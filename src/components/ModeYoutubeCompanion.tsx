// src/components/ModeYoutubeCompanion.tsx
// وضع «مرافق اليوتيوب (5 دقائق ضدّ وهم الفهم)» + وضع «تحدّي صاحبك (رابط بدون إنترنت)»:
// يختار التلميذ الوحدة (أو الدرس المحدّد الذي شاهده عند كتفي أو شاوش) ← 5 أسئلة متجدّدة
// (3 استرجاع + 1 فخّ رسمي بخيارات واقعية + 1 فعل أدائي منهجي)، مع تدوير الأسئلة عند الإعادة
// وإمكانية نسخ رابط تحدّي يفتح نفس الـ 5 أسئلة بالضبط لصديقه.

import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, CheckCircle2, RefreshCw, Share2, Sparkles, Trophy, XCircle } from 'lucide-react';
import { UNITES } from '../data/programme';
import type { Etat, YoutubeCheckRecord } from '../types';
import {
  composerYoutubeCheck,
  evaluerYoutubeCheck,
  leconsDisponiblesYoutube,
  melangerDeterministe,
  type ResultatYoutubeCheck,
  type SessionYoutubeCheck,
} from '../utils/youtubeCompanion';
import {
  creerSeedDefi,
  encoderLienDefi,
  messagePartageDefi,
  type DefiAmi,
} from '../utils/defiPartage';
import { nb } from '../utils/dates';
import { sonApplaudissement, sonClic, sonFaux, sonJuste } from '../utils/son';
import BoutonPartagerCarte from './BoutonPartagerCarte';
import { IcoRetour } from './Icones';

interface Props {
  etat: Etat;
  uniteInitiale?: string;
  defiAmi?: DefiAmi | null;
  onEnregistrerCheck: (record: YoutubeCheckRecord) => void;
  onOuvrirBaniTexte: (uniteId: string) => void;
  onOuvrirMethodologie: () => void;
  onFermer: () => void;
}

function construireSessionYoutube(
  uid: string,
  opts?: { lessonId?: string; seed?: number; vus?: string[] },
): { session: SessionYoutubeCheck; ordres: Record<string, number[]> } {
  const seed = opts?.seed ?? creerSeedDefi();
  const s = composerYoutubeCheck(uid, {
    lessonId: opts?.lessonId || undefined,
    seed,
    dejaVus: opts?.vus,
  });
  const mapOrdres: Record<string, number[]> = {};
  s.questions.forEach((q, qIdx) => {
    mapOrdres[q.id] = melangerDeterministe(
      q.options.map((_, i) => i),
      seed * 13 + qIdx * 7 + 3,
    );
  });
  return { session: s, ordres: mapOrdres };
}

export default function ModeYoutubeCompanion({
  etat,
  uniteInitiale,
  defiAmi,
  onEnregistrerCheck,
  onOuvrirBaniTexte,
  onOuvrirMethodologie,
  onFermer,
}: Props) {
  const uniteDepart = defiAmi?.uniteId ?? uniteInitiale ?? etat.onboarding?.uniteDepart ?? 'u3';
  const lessonDepart = defiAmi?.lessonId ?? '';

  const [uniteChoisie, setUniteChoisie] = useState<string>(uniteDepart);
  const [lessonChoisie, setLessonChoisie] = useState<string>(lessonDepart);
  const [initialisation] = useState(() =>
    construireSessionYoutube(uniteDepart, {
      lessonId: lessonDepart || undefined,
      seed: defiAmi?.seed,
    }),
  );
  const [session, setSession] = useState<SessionYoutubeCheck>(initialisation.session);
  const [ordres, setOrdres] = useState<Record<string, number[]>>(initialisation.ordres);
  const [index, setIndex] = useState<number>(0);
  const [reponses, setReponses] = useState<Record<string, number>>({});
  const [resultat, setResultat] = useState<ResultatYoutubeCheck | null>(null);
  const [dejaVus, setDejaVus] = useState<string[]>([]);
  const [tentative, setTentative] = useState<number>(1);
  const [defiCopie, setDefiCopie] = useState<boolean>(false);
  const conteneurRef = useRef<HTMLDivElement>(null);

  const leconsUnite = useMemo(() => leconsDisponiblesYoutube(uniteChoisie), [uniteChoisie]);

  function lancerSession(
    uid: string,
    opts?: { lessonId?: string; seed?: number; vus?: string[] },
  ) {
    const { session: s, ordres: mapOrdres } = construireSessionYoutube(uid, opts);
    setUniteChoisie(uid);
    setLessonChoisie(opts?.lessonId ?? '');
    setSession(s);
    setOrdres(mapOrdres);
    setIndex(0);
    setReponses({});
    setResultat(null);
    setDefiCopie(false);
  }

  // تحديث تلقائي إذا تغيّر رابط تحدّي الصديق ديناميكيًّا
  useEffect(() => {
    if (defiAmi && (defiAmi.uniteId !== session.uniteId || defiAmi.seed !== session.seed)) {
      lancerSession(defiAmi.uniteId, {
        lessonId: defiAmi.lessonId,
        seed: defiAmi.seed,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defiAmi?.uniteId, defiAmi?.seed]);

  useEffect(() => {
    const el = conteneurRef.current;
    if (el && typeof el.scrollTo === 'function') {
      el.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [session, index, resultat]);

  function demarrer(uid: string, lid?: string) {
    sonClic();
    const nextTentative = tentative + 1;
    setTentative(nextTentative);
    lancerSession(uid, {
      lessonId: lid ?? (uid === uniteChoisie ? lessonChoisie : ''),
      seed: creerSeedDefi() + nextTentative,
      vus: dejaVus,
    });
  }

  function repondre(questionId: string, origIdx: number, correctIdx: number) {
    if (reponses[questionId] !== undefined) return;
    setReponses((prev) => ({ ...prev, [questionId]: origIdx }));
    if (origIdx === correctIdx) sonJuste();
    else sonFaux();
  }

  function suivant() {
    if (!session) return;
    sonClic();
    if (index + 1 < session.questions.length) {
      setIndex((i) => i + 1);
      return;
    }
    const res = evaluerYoutubeCheck(session, reponses);
    setResultat(res);
    setDejaVus((prev) => Array.from(new Set([...prev, ...session.questions.map((q) => q.id)])));
    onEnregistrerCheck({
      date: new Date().toISOString(),
      uniteId: session.uniteId,
      score: res.score,
      total: res.total,
      verdict: res.verdict,
    });
    if (res.verdict === 'solide') sonApplaudissement();
  }

  async function partagerDefiAmi() {
    if (!session || !resultat) return;
    sonClic();
    const baseUrl =
      typeof window !== 'undefined'
        ? `${window.location.origin}${window.location.pathname}`
        : 'https://bousala.app/';
    const lien = encoderLienDefi(baseUrl, {
      uniteId: session.uniteId,
      seed: session.seed,
      scoreAmi: resultat.score,
      totalAmi: resultat.total,
      lessonId: session.lessonId,
    });
    const texte = messagePartageDefi(
      session.lessonTitre ?? session.uniteTitre,
      resultat.score,
      resultat.total,
      lien,
    );
    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({ title: 'تحدّي بوصلة العلوم', text: texte, url: lien });
      } else if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(texte);
      }
      setDefiCopie(true);
      window.setTimeout(() => setDefiCopie(false), 3000);
    } catch {
      try {
        await navigator.clipboard?.writeText(texte);
        setDefiCopie(true);
        window.setTimeout(() => setDefiCopie(false), 3000);
      } catch {
        // المتصفح منع الحافظة أو ألغى المستخدم المشاركة
      }
    }
  }

  return (
    <div
      ref={conteneurRef}
      dir="rtl"
      className="fixed inset-0 z-[var(--z-overlay)] overflow-y-auto bg-cream"
      data-testid="mode-youtube-companion"
    >
      <div className="mx-auto max-w-3xl px-4 pb-20 pt-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <button type="button" onClick={onFermer} className="btn-mini min-h-[40px] px-3">
            <span className="block h-4 w-4">
              <IcoRetour />
            </span>
            <span>رجوع</span>
          </button>

          {!defiAmi && (
            <div className="flex flex-wrap items-center gap-1.5">
              <select
                data-testid="yt-unit-select"
                aria-label="تغيير الوحدة"
                value={uniteChoisie}
                onChange={(e) => demarrer(e.target.value, '')}
                className="min-h-[40px] max-w-[180px] truncate rounded-xl border border-line bg-paper px-2.5 text-xs font-extrabold text-ink focus:border-forest focus:outline-none sm:max-w-[230px]"
              >
                {UNITES.map((u) => (
                  <option key={u.id} value={u.id}>
                    الوحدة {nb(u.numero)} · {u.titre}
                  </option>
                ))}
              </select>
              {leconsUnite.length > 0 && (
                <select
                  data-testid="yt-lesson-select"
                  aria-label="تحديد الدرس"
                  value={lessonChoisie}
                  onChange={(e) => demarrer(uniteChoisie, e.target.value)}
                  className="min-h-[40px] max-w-[140px] truncate rounded-xl border border-line bg-paper px-2 text-xs font-bold text-ink-soft focus:border-forest focus:outline-none sm:max-w-[190px]"
                >
                  <option value="">كلّ الوحدة</option>
                  {leconsUnite.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.titre}
                    </option>
                  ))}
                </select>
              )}
            </div>
          )}
        </div>

        {/* 2) أسئلة الاختبار الـ 5 */}
        {session && !resultat && (() => {
          const q = session.questions[index];
          const ordre = ordres[q.id] ?? q.options.map((_, i) => i);
          const choisie = reponses[q.id];
          const aRepondu = choisie !== undefined;
          const ok = aRepondu && choisie === q.correctIndex;

          return (
            <section className="space-y-4">
              {defiAmi && (
                <div
                  data-testid="defi-ami-banner"
                  className="flex items-center justify-between gap-2 rounded-xl border border-honey-line bg-honey-soft/60 px-3.5 py-2.5 text-xs font-extrabold text-honey-ink"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Trophy className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>
                      تحدّي صديقك في الوحدة {nb(session.uniteNumero)}
                      {defiAmi.scoreAmi !== undefined
                        ? ` · نتيجته: ${nb(defiAmi.scoreAmi)}/${nb(defiAmi.totalAmi ?? 5)}`
                        : ''}
                    </span>
                  </span>
                  <span className="text-[11px]">نفس الأسئلة!</span>
                </div>
              )}

              <div className="carte border-forest/25 bg-sage-soft/25 p-4">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-forest">
                    الوحدة {nb(session.uniteNumero)} · {session.lessonTitre ?? session.uniteTitre}
                  </span>
                  <span className="tnum text-mute">
                    {nb(index + 1)} / {nb(session.questions.length)}
                  </span>
                </div>
                <div className="mt-2.5 grid grid-cols-5 gap-1.5" aria-hidden="true">
                  {session.questions.map((item, i) => (
                    <span
                      key={item.id}
                      className={`h-1.5 rounded-full transition-all duration-300 ${
                        i < index ? 'bg-forest' : i === index ? 'bg-gold' : 'bg-line'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <article key={q.id} className="carte question-enter p-5">
                <p className="text-xs font-extrabold text-honey-ink">{q.badgeAr}</p>
                <h2 className="font-naskh mt-2 text-lg font-black leading-snug text-ink">
                  {q.question}
                </h2>

                <div className="mt-4 space-y-2">
                  {ordre.map((origIdx) => {
                    const estChoisie = choisie === origIdx;
                    const estBonne = origIdx === q.correctIndex;
                    let style = 'border-line bg-paper text-ink hover:border-forest/50 hover:bg-sage-soft/15';
                    if (aRepondu) {
                      if (estBonne) {
                        style = 'border-forest bg-sage-soft/60 font-extrabold text-forest-deep';
                      } else if (estChoisie) {
                        style = 'border-clay bg-clay/10 font-bold text-clay';
                      } else {
                        style = 'border-line bg-paper/60 text-mute';
                      }
                    }
                    return (
                      <button
                        key={origIdx}
                        type="button"
                        disabled={aRepondu}
                        onClick={() => repondre(q.id, origIdx, q.correctIndex)}
                        className={`min-h-[48px] w-full rounded-xl border px-4 py-3 text-right text-sm leading-relaxed transition-all duration-150 active:scale-[0.99] disabled:active:scale-100 ${style}`}
                      >
                        {q.options[origIdx]}
                      </button>
                    );
                  })}
                </div>

                {aRepondu && (
                  <div
                    className={`feedback-reveal mt-4 rounded-xl border p-3.5 text-xs leading-relaxed ${
                      ok
                        ? 'border-forest/35 bg-sage-soft/40 text-forest-deep'
                        : 'border-clay/35 bg-clay/8 text-ink'
                    }`}
                  >
                    <p className="flex items-center gap-1.5 font-extrabold">
                      {ok ? (
                        <>
                          <CheckCircle2 className="h-4 w-4 text-forest" aria-hidden="true" />
                          <span>صحيح ✓ — هذا الفهم ثابت!</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="h-4 w-4 text-clay" aria-hidden="true" />
                          <span>فخّ! هنا بالضبط يظهر الفرق بين المشاهدة والتطبيق</span>
                        </>
                      )}
                    </p>
                    <p className="mt-1 text-ink-soft">{q.explication}</p>
                    <button
                      type="button"
                      onClick={suivant}
                      className="btn btn-primary mt-3 min-h-[44px] w-full text-xs"
                    >
                      {index + 1 < session.questions.length
                        ? 'السؤال التالي ←'
                        : 'اظهر الحكم الصادق ←'}
                    </button>
                  </div>
                )}
              </article>
            </section>
          );
        })()}

        {/* 3) الحكم الصادق + تحدّي الصديق */}
        {session && resultat && (
          <section className="feedback-reveal space-y-4" data-testid="youtube-bilan">
            <div
              className={`carte p-5 ${
                resultat.verdict === 'solide'
                  ? 'border-forest/40 bg-sage-soft/30'
                  : 'border-honey-line bg-honey-soft/45'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold">
                <span className="text-forest">
                  فحص ما بعد اليوتيوب · الوحدة {nb(session.uniteNumero)}
                </span>
                <span className="tnum text-base font-black text-ink">
                  {nb(resultat.score)} / {nb(resultat.total)}
                </span>
              </div>
              <h2 className="font-naskh mt-2 text-2xl font-black text-ink">
                {resultat.titreAr}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{resultat.messageAr}</p>

              {defiAmi && defiAmi.scoreAmi !== undefined && (
                <div className="mt-3 rounded-xl border border-forest/30 bg-paper p-3 text-xs font-extrabold text-forest-deep">
                  {resultat.score > defiAmi.scoreAmi
                    ? `تفوّقت على صديقك! (${nb(resultat.score)}/${nb(resultat.total)} مقابل ${nb(defiAmi.scoreAmi)}/${nb(defiAmi.totalAmi ?? 5)}) 🏆`
                    : resultat.score === defiAmi.scoreAmi
                      ? `تعادل مع صديقك (${nb(resultat.score)}/${nb(resultat.total)}) — أطلق جولة جديدة لكسر التعادل!`
                      : `نتيجتك ${nb(resultat.score)}/${nb(resultat.total)} مقابل ${nb(defiAmi.scoreAmi)}/${nb(defiAmi.totalAmi ?? 5)} لصديقك — راجع النقاط وأعد التحدّي!`}
                </div>
              )}

              {resultat.pointsARevoir.length > 0 && (
                <div className="mt-4 rounded-xl border border-line bg-paper p-4">
                  <p className="text-xs font-extrabold text-clay">
                    النقاط التي تسرّبت منك بعد الفيديو ({nb(resultat.pointsARevoir.length)}):
                  </p>
                  <ul className="mt-2 list-disc space-y-1.5 ps-5 text-xs leading-relaxed text-ink">
                    {resultat.pointsARevoir.map((pt, idx) => (
                      <li key={idx}>{pt}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* زر تحدّي الصديق برابط حتمي بدون إنترنت */}
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  data-testid="yt-share-challenge-btn"
                  onClick={partagerDefiAmi}
                  className="btn-gold inline-flex min-h-[44px] items-center justify-center gap-1.5 px-3 text-xs font-extrabold"
                >
                  {defiCopie ? (
                    <>
                      <Check className="h-4 w-4" aria-hidden="true" />
                      <span>تمّ نسخ رابط التحدّي — أرسله لصديقك!</span>
                    </>
                  ) : (
                    <>
                      <Share2 className="h-4 w-4" aria-hidden="true" />
                      <span>تحدّي صاحبك بنفس الـ 5 أسئلة</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  data-testid="yt-retake-fresh-btn"
                  onClick={() => demarrer(session.uniteId, session.lessonId)}
                  className="btn btn-secondary inline-flex min-h-[44px] items-center justify-center gap-1.5 text-xs"
                >
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  <span>جولة جديدة بأسئلة مختلفة ↻</span>
                </button>
              </div>

              <div className="mt-3">
                <BoutonPartagerCarte
                  donnees={{
                    badgeAr: 'تحدّي كسر وهم اليوتيوب (5 د)',
                    titreAr: `الوحدة ${nb(session.uniteNumero)} · ${session.lessonTitre ?? session.uniteTitre}`,
                    scorePrincipal: `${nb(resultat.score)} / ${nb(resultat.total)}`,
                    sousTitreAr:
                      resultat.verdict === 'solide'
                        ? 'فهم حقيقي ✓ — جاز الاختبار بنجاح!'
                        : 'كشفت ثغرات الفهم قبل الفرض والباك',
                    detailsAr: ['3 استرجاع نشط · 1 فخّ رسمي · 1 فعل أدائي'],
                    accent: resultat.verdict === 'solide' ? 'honey' : 'forest',
                  }}
                  nomFichier={`bousala-youtube-${session.uniteId}.png`}
                />
              </div>

              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => {
                    onFermer();
                    onOuvrirBaniTexte(session.uniteId);
                  }}
                  className="btn btn-primary inline-flex min-h-[44px] items-center justify-center gap-1.5 text-xs"
                >
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  <span>ثبّتها في باني النص العلمي ←</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onFermer();
                    onOuvrirMethodologie();
                  }}
                  className="btn btn-secondary min-h-[44px] text-xs"
                >
                  تدرّب على منهجية الورقة
                </button>
              </div>
              <div className="mt-2">
                <button
                  type="button"
                  onClick={onFermer}
                  className="btn btn-ghost min-h-[44px] w-full text-xs"
                >
                  كافي لليوم
                </button>
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
