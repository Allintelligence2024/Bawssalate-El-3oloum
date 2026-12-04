// src/components/ModeYoutubeCompanion.tsx
// وضع «مرافق اليوتيوب (5 دقائق ضدّ وهم الفهم)» + وضع «تحدّي صاحبك (رابط بدون إنترنت)»:
// يختار التلميذ الوحدة (أو الدرس المحدّد الذي شاهده عند كتفي أو شاوش) ← 5 أسئلة متجدّدة
// (3 استرجاع + 1 فخّ رسمي بخيارات واقعية + 1 فعل أدائي منهجي)، مع تدوير الأسئلة عند الإعادة
// وإمكانية نسخ رابط تحدّي يفتح نفس الـ 5 أسئلة بالضبط لصديقه.

import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, CheckCircle2, PlayCircle, RefreshCw, Share2, Sparkles, Trophy, XCircle } from 'lucide-react';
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

export default function ModeYoutubeCompanion({
  etat,
  uniteInitiale,
  defiAmi,
  onEnregistrerCheck,
  onOuvrirBaniTexte,
  onOuvrirMethodologie,
  onFermer,
}: Props) {
  const [uniteChoisie, setUniteChoisie] = useState<string>(
    defiAmi?.uniteId ?? uniteInitiale ?? etat.onboarding?.uniteDepart ?? 'u3',
  );
  const [lessonChoisie, setLessonChoisie] = useState<string>(defiAmi?.lessonId ?? '');
  const [session, setSession] = useState<SessionYoutubeCheck | null>(null);
  const [ordres, setOrdres] = useState<Record<string, number[]>>({});
  const [index, setIndex] = useState<number>(0);
  const [reponses, setReponses] = useState<Record<string, number>>({});
  const [resultat, setResultat] = useState<ResultatYoutubeCheck | null>(null);
  const [dejaVus, setDejaVus] = useState<string[]>([]);
  const [tentative, setTentative] = useState<number>(1);
  const [defiCopie, setDefiCopie] = useState<boolean>(false);
  const conteneurRef = useRef<HTMLDivElement>(null);

  const leconsUnite = useMemo(() => leconsDisponiblesYoutube(uniteChoisie), [uniteChoisie]);
  const historique = useMemo(() => etat.youtubeChecks ?? [], [etat.youtubeChecks]);

  function lancerSession(
    uid: string,
    opts?: { lessonId?: string; seed?: number; vus?: string[] },
  ) {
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
    setUniteChoisie(uid);
    setSession(s);
    setOrdres(mapOrdres);
    setIndex(0);
    setReponses({});
    setResultat(null);
    setDefiCopie(false);
  }

  // فتح مباشر عند القدوم عبر رابط تحدّي صديق (?challenge=u3-4821&score=4)
  useEffect(() => {
    if (defiAmi) {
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
      className="fixed inset-0 z-[90] overflow-y-auto bg-cream"
      data-testid="mode-youtube-companion"
    >
      <div className="mx-auto max-w-3xl px-4 pb-20 pt-5">
        <div className="mb-4 flex items-center justify-between gap-2">
          <button type="button" onClick={onFermer} className="btn-mini min-h-[44px] px-3">
            <span className="block h-4 w-4">
              <IcoRetour />
            </span>
            <span>رجوع</span>
          </button>
          <span className="text-xs font-extrabold text-forest">
            {defiAmi ? 'تحدّي صديق · نفس الـ 5 أسئلة' : '5 أسئلة متجدّدة · كسر وهم الفهم'}
          </span>
        </div>

        {/* 1) اختيار الوحدة والدرس بعد مشاهدة الفيديو */}
        {!session && (
          <section className="space-y-4">
            <header>
              <p className="oeil">مرافق اليوتيوب · التطبيق بعد الفهم</p>
              <h1 className="titre-1 mt-0.5">كملت فيديو في اليوتيوب؟</h1>
              <p className="petit doux mt-1">
                كي تتفرّج على شرح الأستاذ تحسّ روحك فهمت كلش — اختبر نفسك الآن في 5 أسئلة دقيقة
                متجدّدة في كلّ جولة (3 استرجاع + 1 فخّ رسمي + 1 فعل أدائي) لتتأكّد هل هو فهم حقيقي أم وهم فيديو.
              </p>
            </header>

            {/* بطاقة الانطلاق السريع للوحدة المختارة — تظهر مباشرة فوق الطيّة على الهاتف */}
            {(() => {
              const uActuelle = UNITES.find((u) => u.id === uniteChoisie) ?? UNITES[0];
              return (
                <div className="carte border-forest/35 bg-sage-soft/30 p-4 sm:p-5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[11px] font-extrabold text-forest">الوحدة الجاهزة للفحص</p>
                      <p className="mt-0.5 text-sm font-black text-ink">
                        الوحدة {nb(uActuelle.numero)} · {uActuelle.titre}
                      </p>
                    </div>
                    <PlayCircle className="h-6 w-6 shrink-0 text-forest" aria-hidden="true" />
                  </div>

                  {leconsUnite.length > 0 && (
                    <div className="mt-3 border-t border-forest/15 pt-3">
                      <p className="text-xs font-extrabold text-ink">
                        حدّد درس الفيديو (اختياري):
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            sonClic();
                            setLessonChoisie('');
                          }}
                          className={`chip text-[11px] font-bold ${
                            lessonChoisie === ''
                              ? 'border-forest bg-forest text-paper'
                              : 'bg-paper text-ink'
                          }`}
                        >
                          كلّ الوحدة (مزيج متجدّد)
                        </button>
                        {leconsUnite.map((l) => (
                          <button
                            key={l.id}
                            type="button"
                            onClick={() => {
                              sonClic();
                              setLessonChoisie(l.id);
                            }}
                            className={`chip text-[11px] font-bold ${
                              lessonChoisie === l.id
                                ? 'border-forest bg-forest text-paper'
                                : 'bg-paper text-ink'
                            }`}
                          >
                            {l.titre}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <button
                    type="button"
                    data-testid="yt-start-btn"
                    onClick={() => demarrer(uniteChoisie, lessonChoisie)}
                    className="btn btn-primary mt-4 min-h-[48px] w-full text-sm"
                  >
                    ابدأ فحص الـ 5 أسئلة الآن ←
                  </button>
                </div>
              );
            })()}

            <div className="carte p-4 sm:p-5">
              <p className="text-xs font-extrabold text-ink">أو اختر وحدة أخرى:</p>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {UNITES.map((u) => {
                  const dernier = [...historique]
                    .reverse()
                    .find((h) => h.uniteId === u.id);
                  const actif = u.id === uniteChoisie;
                  return (
                    <button
                      key={u.id}
                      type="button"
                      data-testid={`yt-unit-${u.id}`}
                      aria-pressed={actif}
                      onClick={() => {
                        sonClic();
                        setUniteChoisie(u.id);
                        setLessonChoisie('');
                      }}
                      className={`flex min-h-[54px] items-center justify-between gap-3 rounded-xl border p-3 text-right transition-colors ${
                        actif
                          ? 'border-forest bg-sage-soft/55'
                          : 'border-line bg-paper hover:border-forest/45'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-extrabold text-ink">
                          الوحدة {nb(u.numero)} · {u.titre}
                        </p>
                        <p className="mt-0.5 text-[11px] text-mute">
                          {dernier
                            ? `آخر فحص: ${nb(dernier.score)}/${nb(dernier.total)} · ${
                                dernier.verdict === 'solide' ? 'فهم حقيقي ✓' : 'تحتاج تثبيتًا'
                              }`
                            : 'أسئلة متجدّدة في كلّ محاولة'}
                        </p>
                      </div>
                      <PlayCircle
                        className={`h-5 w-5 shrink-0 ${actif ? 'text-forest' : 'text-mute'}`}
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        )}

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
                      className={`h-1.5 rounded-full ${
                        i < index ? 'bg-forest' : i === index ? 'bg-gold' : 'bg-line'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <article className="carte p-5">
                <p className="text-xs font-extrabold text-honey-ink">{q.badgeAr}</p>
                <h2 className="font-naskh mt-2 text-lg font-black leading-snug text-ink">
                  {q.question}
                </h2>

                <div className="mt-4 space-y-2">
                  {ordre.map((origIdx) => {
                    const estChoisie = choisie === origIdx;
                    const estBonne = origIdx === q.correctIndex;
                    let style = 'border-line bg-paper text-ink hover:border-forest/50';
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
                        className={`min-h-[48px] w-full rounded-xl border px-4 py-3 text-right text-sm leading-relaxed transition-colors ${style}`}
                      >
                        {q.options[origIdx]}
                      </button>
                    );
                  })}
                </div>

                {aRepondu && (
                  <div
                    className={`mt-4 rounded-xl border p-3.5 text-xs leading-relaxed ${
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
          <section className="space-y-4" data-testid="youtube-bilan">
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
              <div className="mt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setSession(null)}
                  className="btn btn-ghost min-h-[44px] flex-1 text-xs"
                >
                  اختبر وحدة أو درسًا آخر
                </button>
                <button
                  type="button"
                  onClick={onFermer}
                  className="btn btn-ghost min-h-[44px] flex-1 text-xs"
                >
                  رجوع
                </button>
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
