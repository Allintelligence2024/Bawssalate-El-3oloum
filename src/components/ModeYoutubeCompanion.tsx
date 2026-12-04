// src/components/ModeYoutubeCompanion.tsx
// وضع «مرافق اليوتيوب (5 دقائق ضدّ وهم الفهم)» — بعد مشاهدة فيديو كتفي أو شاوش،
// يختبر التلميذ نفسه في 5 أسئلة خاطفة على نفس الوحدة ويحصل على حكم صادق:
// «فهم حقيقي ✓» أو «انتبه: هذا وهم الفهم تاع الفيديو!».

import { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, PlayCircle, Sparkles, XCircle } from 'lucide-react';
import { UNITES } from '../data/programme';
import type { Etat, YoutubeCheckRecord } from '../types';
import {
  composerYoutubeCheck,
  evaluerYoutubeCheck,
  type ResultatYoutubeCheck,
  type SessionYoutubeCheck,
} from '../utils/youtubeCompanion';
import { nb } from '../utils/dates';
import { melange } from '../utils/melange';
import { sonApplaudissement, sonClic, sonFaux, sonJuste } from '../utils/son';
import BoutonPartagerCarte from './BoutonPartagerCarte';
import { IcoRetour } from './Icones';

interface Props {
  etat: Etat;
  uniteInitiale?: string;
  onEnregistrerCheck: (record: YoutubeCheckRecord) => void;
  onOuvrirBaniTexte: (uniteId: string) => void;
  onOuvrirMethodologie: () => void;
  onFermer: () => void;
}

export default function ModeYoutubeCompanion({
  etat,
  uniteInitiale,
  onEnregistrerCheck,
  onOuvrirBaniTexte,
  onOuvrirMethodologie,
  onFermer,
}: Props) {
  const [uniteChoisie, setUniteChoisie] = useState<string>(
    uniteInitiale ?? etat.onboarding?.uniteDepart ?? 'u3',
  );
  const [session, setSession] = useState<SessionYoutubeCheck | null>(null);
  const [ordres, setOrdres] = useState<Record<string, number[]>>({});
  const [index, setIndex] = useState<number>(0);
  const [reponses, setReponses] = useState<Record<string, number>>({});
  const [resultat, setResultat] = useState<ResultatYoutubeCheck | null>(null);
  const conteneurRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = conteneurRef.current;
    if (el && typeof el.scrollTo === 'function') {
      el.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [session, index, resultat]);

  const historique = useMemo(() => etat.youtubeChecks ?? [], [etat.youtubeChecks]);

  function demarrer(uid: string) {
    sonClic();
    const s = composerYoutubeCheck(uid);
    const mapOrdres: Record<string, number[]> = {};
    for (const q of s.questions) {
      mapOrdres[q.id] = melange(q.options.map((_, i) => i));
    }
    setUniteChoisie(uid);
    setSession(s);
    setOrdres(mapOrdres);
    setIndex(0);
    setReponses({});
    setResultat(null);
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
    onEnregistrerCheck({
      date: new Date().toISOString(),
      uniteId: session.uniteId,
      score: res.score,
      total: res.total,
      verdict: res.verdict,
    });
    if (res.verdict === 'solide') sonApplaudissement();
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
            5 أسئلة · 5 دقائق · كسر وهم الفهم
          </span>
        </div>

        {/* 1) اختيار الوحدة بعد مشاهدة الفيديو */}
        {!session && (
          <section className="space-y-4">
            <header>
              <p className="oeil">مرافق اليوتيوب · التطبيق بعد الفهم</p>
              <h1 className="titre-1 mt-0.5">كملت فيديو في اليوتيوب؟</h1>
              <p className="petit doux mt-1">
                كي تتفرّج على شرح الأستاذ تحسّ روحك فهمت كلش — اختبر نفسك الآن في 5 أسئلة دقيقة
                (3 استرجاع + 1 فخّ رسمي + 1 فعل أدائي) لتتأكّد هل هو فهم حقيقي أم وهم فيديو.
              </p>
            </header>

            <div className="carte p-4 sm:p-5">
              <p className="text-xs font-extrabold text-ink">اختر الوحدة التي شاهدت شرحها للتوّ:</p>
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
                      onClick={() => demarrer(u.id)}
                      className={`flex min-h-[56px] items-center justify-between gap-3 rounded-xl border p-3 text-right transition-colors ${
                        actif
                          ? 'border-forest bg-sage-soft/45'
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
                            : '5 أسئلة · 5 دقائق'}
                        </p>
                      </div>
                      <PlayCircle className="h-5 w-5 shrink-0 text-forest" aria-hidden="true" />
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
              <div className="carte border-forest/25 bg-sage-soft/25 p-4">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-forest">
                    الوحدة {nb(session.uniteNumero)} · {session.uniteTitre}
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

        {/* 3) الحكم الصادق */}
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

              <div className="mt-4">
                <BoutonPartagerCarte
                  donnees={{
                    badgeAr: 'تحدّي كسر وهم اليوتيوب (5 د)',
                    titreAr: `الوحدة ${nb(session.uniteNumero)} · ${session.uniteTitre}`,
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
                  اختبر وحدة أخرى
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
