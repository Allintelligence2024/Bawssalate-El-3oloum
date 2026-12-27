// المحرّك الموحّد لورشات الخرائط الذهنية التفاعلية (الاقتراح أ):
// - خريطة SVG حقيقية تُبنى وتُضاء عقدةً بعقدة في الوقت الفعلي.
// - نقرة واحدة على البطاقة (بلا زرّ «ضع البطاقة» ولا إعادة خلط عقابية عند الخطأ).
// - سؤال موجّه واضح فوق كل خطوة + تلميح فوري من «المستكشف» عند الخطأ.
// - نفس المسار المتوقّع في 3 مراحل سريعة (~3 د): ابنِ الخريطة ← اربط الفكرة ← تثبيت سريع + بطاقة الخريطة الصوتية.

import { useEffect, useRef, useState } from 'react';
import { atelierCarteParId, type AtelierCarteSpec } from '../data/ateliersCartes';
import {
  choisirCarteNoeud,
  creerEtatAtelier,
  noeudCourant,
  passerAuxLiens,
  progressionAtelier,
  repondreLien,
  repondreVerif,
  suivantLien,
  suivantVerif,
} from '../utils/atelierCarteMoteur';
import { nb } from '../utils/dates';
import { arreterVoixArabe, lireVoixArabe, paroleDisponible } from '../utils/paroleAr';
import { sonApplaudissement, sonFaux, sonJuste } from '../utils/son';
import { CadreAtelier } from './AtelierCadre';
import CarteAtelierSvg from './CarteAtelierSvg';
import MascotteKunz from './MascotteKunz';

interface Props {
  spec?: AtelierCarteSpec;
  atelierId?: string;
  fait?: boolean;
  onFermer: () => void;
  onTerminer: () => void;
  onVoirLecon?: () => void;
  onVoirLeconId?: (lessonId: string) => void;
}

const ETIQUETTES_ETAPES = ['ابنِ الخريطة', 'اربط الفكرة', 'تثبيت والبطاقة'] as const;

export default function MoteurAtelierCarte(props: Props) {
  const specResolue = props.spec ?? (props.atelierId ? atelierCarteParId(props.atelierId) : undefined);
  if (!specResolue) return null;
  return (
    <MoteurAtelierCarteInterne
      spec={specResolue}
      fait={props.fait}
      onFermer={props.onFermer}
      onTerminer={props.onTerminer}
      onVoirLecon={
        props.onVoirLecon ??
        (props.onVoirLeconId ? () => props.onVoirLeconId!(specResolue.lessonId) : undefined)
      }
    />
  );
}

function MoteurAtelierCarteInterne({
  spec,
  onFermer,
  onTerminer,
  onVoirLecon,
}: {
  spec: AtelierCarteSpec;
  fait?: boolean;
  onFermer: () => void;
  onTerminer: () => void;
  onVoirLecon?: () => void;
}) {
  const [etat, setEtat] = useState(() => creerEtatAtelier(spec));
  const [enLectureAudio, setEnLectureAudio] = useState(false);
  const applaudissementJoue = useRef(false);

  // إيقاف الصوت تلقائيًا عند مغادرة الورشة
  useEffect(() => {
    return () => {
      arreterVoixArabe();
    };
  }, []);

  // لحن الاحتفال مرّة واحدة عند فتح البطاقة النهائية (ونحفظ الإتمام عند الرجوع حتى لا تُغلق البطاقة قبل قراءتها!)
  useEffect(() => {
    if (etat.phase === 'finale' && !applaudissementJoue.current) {
      applaudissementJoue.current = true;
      sonApplaudissement();
    }
  }, [etat.phase]);

  const prog = progressionAtelier(etat, spec);
  const cible = noeudCourant(etat, spec);
  const indexActifSvg =
    etat.phase === 'construire' && cible ? etat.noeudsPlaces.length : null;

  const noeudInspecte =
    spec.noeuds.find((n) => n.id === etat.noeudInspecteId) ?? null;

  const cartesDisponibles = etat.ordreCartes
    .filter((id) => !etat.noeudsPlaces.includes(id))
    .map((id) => spec.noeuds.find((n) => n.id === id)!)
    .filter(Boolean);

  function gererChoixCarte(noeudId: string): void {
    const res = choisirCarteNoeud(etat, spec, noeudId);
    setEtat(res.etat);
    if (res.juste) {
      sonJuste();
    } else {
      sonFaux();
    }
  }

  function gererReponseLien(indexOption: number): void {
    const res = repondreLien(etat, spec, indexOption);
    setEtat(res.etat);
    if (res.juste) sonJuste();
    else sonFaux();
  }

  function gererReponseVerif(indexOption: number): void {
    const res = repondreVerif(etat, spec, indexOption);
    setEtat(res.etat);
    if (res.juste) sonJuste();
    else sonFaux();
  }

  function basculerAudioResume(): void {
    if (enLectureAudio) {
      arreterVoixArabe();
      setEnLectureAudio(false);
      return;
    }
    const ok = lireVoixArabe(spec.audioResume, {
      onDebut: () => setEnLectureAudio(true),
      onFin: () => setEnLectureAudio(false),
      onErreur: () => setEnLectureAudio(false),
    });
    if (!ok) setEnLectureAudio(false);
  }

  function fermerOuEnregistrer(): void {
    arreterVoixArabe();
    if (etat.phase === 'finale') {
      onTerminer();
    } else {
      onFermer();
    }
  }

  function recommencer(): void {
    arreterVoixArabe();
    setEnLectureAudio(false);
    applaudissementJoue.current = false;
    setEtat(creerEtatAtelier(spec, Date.now() % 99991));
  }

  const lienCourant = spec.liens[etat.indexLien];
  const verifCourante = spec.verification[etat.indexVerif];
  const voixOk = paroleDisponible();

  return (
    <CadreAtelier
      surtitre={spec.surtitre}
      titre={spec.titre}
      onFermer={fermerOuEnregistrer}
      onVoirLecon={onVoirLecon}
      carte="card p-4 sm:p-6"
    >
      {/* شريط التقدّم الموحّد بأسلوب Duolingo + المراحل الثلاث الواضحة */}
      <div className="mb-5">
        <div className="mb-2 flex items-center justify-between gap-2 text-xs font-extrabold">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            {ETIQUETTES_ETAPES.map((label, idx) => {
              const num = (idx + 1) as 1 | 2 | 3;
              const actif = prog.etapeNumero === num && etat.phase !== 'finale';
              const fait = num < prog.etapeNumero || etat.phase === 'finale';
              return (
                <span
                  key={label}
                  className={
                    actif
                      ? 'text-forest'
                      : fait
                        ? 'text-ink-soft'
                        : 'text-mute opacity-70'
                  }
                >
                  {fait ? '✓ ' : `${nb(num)}. `}
                  {label}
                </span>
              );
            })}
          </div>
          <span className="tnum shrink-0 text-forest">{nb(prog.pourcentage)}٪</span>
        </div>
        <div
          className="jauge h-2.5"
          role="progressbar"
          aria-valuenow={prog.pourcentage}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="تقدّم ورشة الخريطة الذهنية"
        >
          <div className="jauge__r" style={{ width: `${prog.pourcentage}%` }} />
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════════════
          المرحلة 1: ابنِ الخريطة (خريطة SVG تفاعلية + سؤال موجّه + نقرة واحدة)
         ══════════════════════════════════════════════════════════════════ */}
      {etat.phase === 'construire' && (
        <div className="space-y-4">
          {/* مساحة الرسم التفاعلي SVG */}
          <div
            className="overflow-hidden rounded-2xl border border-line bg-bg/60 p-2.5 sm:p-3.5"
            data-testid="atelier-carte-svg"
          >
            <CarteAtelierSvg
              spec={spec}
              noeudsPlaces={etat.noeudsPlaces}
              indexActif={indexActifSvg}
              noeudInspecteId={etat.noeudInspecteId}
              onInspecterNoeud={(id) =>
                setEtat((prev) => ({
                  ...prev,
                  noeudInspecteId: prev.noeudInspecteId === id ? null : id,
                }))
              }
            />
          </div>

          {/* شرح العقدة المثبّتة الأخيرة أو المختارة */}
          {noeudInspecte && etat.noeudsPlaces.includes(noeudInspecte.id) && !etat.indiceActif && (
            <div className="rounded-xl border border-forest/25 bg-sage-soft/55 px-3.5 py-2.5 text-xs leading-relaxed text-ink">
              <span className="font-extrabold text-forest">
                ✓ {noeudInspecte.etiquetteSvg} ({noeudInspecte.sousTagSvg}):{' '}
              </span>
              <span>{noeudInspecte.detail}</span>
            </div>
          )}

          {/* تلميح المستكشف المحدّد عند الخطأ (بلا إعادة خلط عقابية) */}
          {etat.indiceActif && (
            <MascotteKunz compact humeur="piege" message={etat.indiceActif} />
          )}

          {cible ? (
            <>
              {/* السؤال الموجّه للخطوة الحالية */}
              <div className="rounded-2xl border border-honey-line bg-honey-soft/55 px-4 py-3">
                <p className="text-[11px] font-extrabold text-honey-ink">
                  الخطوة {nb(etat.noeudsPlaces.length + 1)} من {nb(spec.noeuds.length)} · انقر نقرة واحدة على البطاقة الصحيحة
                </p>
                <h2 className="font-naskh mt-1 text-base font-extrabold leading-snug text-ink sm:text-lg">
                  {cible.questionGuide}
                </h2>
              </div>

              {/* بطاقات الاختيار المباشرة (نقرة واحدة — بلا زر تأكيد إضافي) */}
              <div className="grid gap-2.5 sm:grid-cols-2" role="group" aria-label="بطاقات بناء الخريطة">
                {cartesDisponibles.map((carte) => {
                  const estRefusee = etat.dernierRefusId === carte.id;
                  return (
                    <button
                      key={carte.id}
                      type="button"
                      onClick={() => gererChoixCarte(carte.id)}
                      className={`min-h-[54px] rounded-2xl border-2 px-4 py-3 text-right text-sm font-extrabold leading-snug transition-colors ${
                        estRefusee
                          ? 'border-clay bg-clay-soft/60 text-clay'
                          : 'border-line bg-paper text-ink hover:border-forest hover:bg-sage-soft/45'
                      }`}
                    >
                      <span className="flex items-center justify-between gap-2">
                        <span>{carte.titreCarte}</span>
                        {estRefusee && (
                          <span className="shrink-0 text-xs font-black" aria-hidden="true">
                            ✕
                          </span>
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            /* اكتملت الخريطة البصرية — زر واضح للانتقال إلى مرحلة الربط */
            <div className="space-y-3 rounded-2xl border border-forest/35 bg-sage-soft/50 p-4">
              <p className="font-naskh text-base font-extrabold text-forest">
                أحسنت! اكتملت خريطتك البصرية بنجاح.
              </p>
              <p className="text-xs leading-relaxed text-ink-soft">
                يمكنك النقر على أيّ عقدة في الرسم لمراجعة شرحها، ثمّ الانتقال لربط السبب بالنتيجة.
              </p>
              <button
                type="button"
                onClick={() => setEtat((prev) => passerAuxLiens(prev, spec))}
                className="btn btn-primary w-full"
              >
                ننتقل إلى الربط السببي ({nb(spec.liens.length)} روابط سريعة) ←
              </button>
            </div>
          )}
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════
          المرحلة 2: اربط السبب بالنتيجة (3 روابط سريعة بنقرة واحدة)
         ══════════════════════════════════════════════════════════════════ */}
      {etat.phase === 'liens' && lienCourant && (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs font-bold text-mute">
            <span>الربط السببي السريع</span>
            <span className="tnum">
              رابط {nb(etat.indexLien + 1)} من {nb(spec.liens.length)}
            </span>
          </div>

          <div className="rounded-2xl border border-forest/30 bg-sage-soft/45 p-4">
            <p className="text-[11px] font-extrabold text-forest">السبب / المعطى العلمي</p>
            <h2 className="font-naskh mt-1 text-lg font-extrabold leading-snug text-ink">
              {lienCourant.cause}
            </h2>
            <p className="mt-1.5 text-xs font-bold text-ink-soft">
              ← اختر النتيجة العلمية المباشرة:
            </p>
          </div>

          <div className="grid gap-2.5">
            {lienCourant.options.map((opt, idx) => {
              const fb = etat.feedbackLien;
              const estBonne = idx === lienCourant.bonneIndex;
              const estChoisie = fb?.indexOption === idx;
              let style = 'border-line bg-paper text-ink hover:border-forest hover:bg-sage-soft/40';
              if (fb) {
                if (estBonne) {
                  style = 'border-forest bg-sage-soft text-forest';
                } else if (estChoisie && !fb.juste) {
                  style = 'border-clay bg-clay-soft/60 text-clay';
                } else {
                  style = 'border-line bg-paper/60 text-mute opacity-70';
                }
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={Boolean(fb)}
                  onClick={() => gererReponseLien(idx)}
                  className={`min-h-[52px] rounded-2xl border-2 px-4 py-3 text-right text-sm font-bold leading-relaxed transition-colors ${style}`}
                >
                  <span className="flex items-center justify-between gap-3">
                    <span>{opt}</span>
                    {fb && estBonne && <span className="shrink-0 font-black">✓ صواب</span>}
                    {fb && estChoisie && !fb.juste && <span className="shrink-0 font-black">✕ خطأ</span>}
                  </span>
                </button>
              );
            })}
          </div>

          {etat.feedbackLien && (
            <div className="space-y-3">
              <div
                className={`rounded-2xl border p-3.5 text-sm leading-relaxed ${
                  etat.feedbackLien.juste
                    ? 'border-forest/35 bg-sage-soft/60 text-ink'
                    : 'border-clay/35 bg-clay-soft/50 text-ink'
                }`}
              >
                <p className="font-extrabold">
                  {etat.feedbackLien.juste ? '✓ ربط دقيق!' : 'توضيح علمي سريع:'}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-ink-soft">
                  {etat.feedbackLien.explication}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEtat((prev) => suivantLien(prev, spec))}
                className="btn btn-primary w-full"
              >
                {etat.indexLien + 1 < spec.liens.length
                  ? 'الرابط التالي ←'
                  : 'إلى التثبيت السريع (سؤالان) ←'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════
          المرحلة 3: تثبيت سريع نشط (سؤالان بدل الكشف السلبي)
         ══════════════════════════════════════════════════════════════════ */}
      {etat.phase === 'verifier' && verifCourante && (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs font-bold text-mute">
            <span>تثبيت سريع قبل فتح البطاقة النهائية</span>
            <span className="tnum">
              سؤال {nb(etat.indexVerif + 1)} من {nb(spec.verification.length)}
            </span>
          </div>

          <div className="rounded-2xl border border-honey-line bg-honey-soft/50 p-4">
            <p className="text-[11px] font-extrabold text-honey-ink">اختبار ذاكرة نشط</p>
            <h2 className="font-naskh mt-1 text-lg font-extrabold leading-snug text-ink">
              {verifCourante.question}
            </h2>
          </div>

          <div className="grid gap-2.5">
            {verifCourante.options.map((opt, idx) => {
              const fb = etat.feedbackVerif;
              const estBonne = idx === verifCourante.bonneIndex;
              const estChoisie = fb?.indexOption === idx;
              let style = 'border-line bg-paper text-ink hover:border-forest hover:bg-sage-soft/40';
              if (fb) {
                if (estBonne) {
                  style = 'border-forest bg-sage-soft text-forest';
                } else if (estChoisie && !fb.juste) {
                  style = 'border-clay bg-clay-soft/60 text-clay';
                } else {
                  style = 'border-line bg-paper/60 text-mute opacity-70';
                }
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={Boolean(fb)}
                  onClick={() => gererReponseVerif(idx)}
                  className={`min-h-[52px] rounded-2xl border-2 px-4 py-3 text-right text-sm font-bold leading-relaxed transition-colors ${style}`}
                >
                  <span className="flex items-center justify-between gap-3">
                    <span>{opt}</span>
                    {fb && estBonne && <span className="shrink-0 font-black">✓ صواب</span>}
                    {fb && estChoisie && !fb.juste && <span className="shrink-0 font-black">✕ خطأ</span>}
                  </span>
                </button>
              );
            })}
          </div>

          {etat.feedbackVerif && (
            <div className="space-y-3">
              <div
                className={`rounded-2xl border p-3.5 text-sm leading-relaxed ${
                  etat.feedbackVerif.juste
                    ? 'border-forest/35 bg-sage-soft/60 text-ink'
                    : 'border-clay/35 bg-clay-soft/50 text-ink'
                }`}
              >
                <p className="font-extrabold">
                  {etat.feedbackVerif.juste ? '✓ مثبتة في الذاكرة!' : 'احفظ هذه القاعدة:'}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-ink-soft">
                  {etat.feedbackVerif.explication}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEtat((prev) => suivantVerif(prev, spec))}
                className="btn btn-primary w-full"
              >
                {etat.indexVerif + 1 < spec.verification.length
                  ? 'السؤال الأخير ←'
                  : 'افتح بطاقة الخريطة المكتملة ←'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════
          المرحلة 4: البطاقة النهائية المكتملة + خريطة تفاعلية + ملخّص صوتي
         ══════════════════════════════════════════════════════════════════ */}
      {etat.phase === 'finale' && (
        <div className="space-y-4">
          <MascotteKunz
            compact
            humeur="victoire"
            message={`بطل! أتممت خريطة «${spec.titre}». انقر على أيّ عقدة في الرسم لمراجعتها، أو استمع للملخّص الصوتي السريع.`}
          />

          {/* الخريطة المكتملة التفاعلية (انقر على أي عقدة للشرح) */}
          <div className="overflow-hidden rounded-2xl border border-forest/35 bg-bg/60 p-2.5 sm:p-3.5">
            <CarteAtelierSvg
              spec={spec}
              noeudsPlaces={spec.noeuds.map((n) => n.id)}
              indexActif={null}
              noeudInspecteId={etat.noeudInspecteId}
              onInspecterNoeud={(id) =>
                setEtat((prev) => ({ ...prev, noeudInspecteId: id }))
              }
            />
          </div>

          {noeudInspecte && (
            <div className="rounded-xl border border-forest/25 bg-sage-soft/55 px-4 py-3 text-xs leading-relaxed text-ink">
              <p className="font-extrabold text-forest">
                {noeudInspecte.etiquetteSvg} · {noeudInspecte.sousTagSvg}
              </p>
              <p className="mt-1 text-ink-soft">{noeudInspecte.detail}</p>
            </div>
          )}

          {/* مشغّل الملخّص الصوتي بصوت المستكشف */}
          <div className="flex flex-col gap-3 rounded-2xl border border-honey-line bg-honey-soft/55 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-extrabold text-honey-ink">
                ملخّص صوتي قصير · بوصلة العلوم
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-ink-soft">
                استمع للخريطة كاملة في أقلّ من 30 ثانية لتثبيت التسلسل العلمي في ذهنك.
              </p>
            </div>
            {voixOk ? (
              <button
                type="button"
                onClick={basculerAudioResume}
                className="btn btn-gold min-h-[42px] shrink-0 whitespace-nowrap px-4 text-xs"
              >
                <span aria-hidden="true">{enLectureAudio ? '■' : '▶'}</span>
                <span>{enLectureAudio ? 'إيقاف الملخّص' : 'اسمع الملخّص'}</span>
              </button>
            ) : (
              <span className="text-xs font-bold text-mute">
                الصوت غير مدعوم على هذا المتصفح
              </span>
            )}
          </div>

          {/* 3 نقاط ذهبية للبطاقة */}
          <section className="rounded-2xl border border-line bg-paper p-4" aria-label="نقاط أساسية للتذكّر">
            <h2 className="font-naskh text-base font-extrabold text-ink">
              3 نقاط أساسية من هذه الخريطة
            </h2>
            <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-ink-soft">
              {spec.pointsCles.map((pt, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span
                    className="tnum mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sage-soft text-[11px] font-extrabold text-forest"
                    aria-hidden="true"
                  >
                    {nb(i + 1)}
                  </span>
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </section>

          <div className="grid gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              onClick={fermerOuEnregistrer}
              className="btn btn-primary w-full"
            >
              حفظ الخريطة والرجوع للورشات
            </button>
            <button
              type="button"
              onClick={recommencer}
              className="btn btn-secondary w-full"
            >
              أعِد بناء الخريطة
            </button>
          </div>
        </div>
      )}
    </CadreAtelier>
  );
}
