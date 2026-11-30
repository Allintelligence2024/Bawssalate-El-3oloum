// «المستكشف» — شجرة أسئلة منهجية بالنقر مع قراءة صوتية كاملة لكل جواب وكبسولات وملخّصات الدروس.

import { useEffect, useState } from 'react';
import { BRANCHES, QUESTIONS, questionParId, questionsDeBranche, type LienMourchid } from '../data/mourchid';
import { nb } from '../utils/dates';
import { prechaufferAudioMourchid } from '../utils/audioMourchidChargeur';
import { prechaufferAudioLecons } from '../utils/audioLeconsChargeur';
import { arreterVoixArabe, lireVoixArabe, paroleDisponible } from '../utils/paroleAr';
import AudioMourchidBloc from './AudioMourchidBloc';
import BibliothequeResumesLecons from './BibliothequeResumesLecons';
import { IcoRetour } from './Icones';

interface Props {
  onAller: (vers: LienMourchid) => void;
  onFermer: () => void;
}

function IcoHautParleur() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4 shrink-0" aria-hidden="true">
      <path
        d="M11 5L6 9H3v6h3l5 4V5zM15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IcoStop() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4 shrink-0" aria-hidden="true">
      <rect x="6" y="6" width="12" height="12" rx="2.5" />
    </svg>
  );
}

export default function Mourchid({ onAller, onFermer }: Props) {
  const [branche, setBranche] = useState<string | null>(null);
  const [questionId, setQuestionId] = useState<string | null>(null);
  const [enLectureVoix, setEnLectureVoix] = useState(false);
  const question = questionId ? questionParId(questionId) : undefined;
  const brancheCourante = BRANCHES.find((b) => b.id === (question?.branche ?? branche));

  useEffect(() => {
    prechaufferAudioMourchid();
    prechaufferAudioLecons();
  }, []);

  useEffect(() => {
    arreterVoixArabe();
    setEnLectureVoix(false);
    return () => {
      arreterVoixArabe();
    };
  }, [questionId, branche]);

  function basculerLectureReponse(texte: string) {
    if (enLectureVoix) {
      arreterVoixArabe();
      setEnLectureVoix(false);
      return;
    }
    const ok = lireVoixArabe(texte, {
      onDebut: () => setEnLectureVoix(true),
      onFin: () => setEnLectureVoix(false),
    });
    if (!ok) setEnLectureVoix(false);
  }

  function retour() {
    arreterVoixArabe();
    setEnLectureVoix(false);
    if (question) setQuestionId(null);
    else if (branche) setBranche(null);
    else onFermer();
  }

  return (
    <div dir="rtl" className="flex min-h-dvh flex-col bg-bg">
      <header className="sticky top-0 z-20 border-b border-line bg-paper px-4 pb-3 pt-4">
        <div className="mx-auto flex max-w-3xl items-center gap-3">
          <button
            type="button"
            onClick={retour}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-line bg-bg text-ink-soft transition-colors hover:border-forest hover:bg-sage-soft"
            aria-label="رجوع"
          >
            <span className="block h-5 w-5"><IcoRetour /></span>
          </button>
          <div className="min-w-0">
            <p className="eyebrow">المستكشف · {nb(QUESTIONS.length)} سؤالًا في المنهجية</p>
            <h1 className="font-naskh truncate text-xl font-black">
              {question ? brancheCourante?.titre : brancheCourante?.titre ?? 'اسأل المستكشف'}
            </h1>
          </div>
        </div>
      </header>

      <main className="flex-1 px-4 pb-16 pt-4">
        <div className="mx-auto max-w-3xl">
          {!branche && !question && (
            <>
              <div className="card flex items-center gap-4 p-5">
                <img src="/mascotte.webp" alt="المستكشف" className="h-16 w-16 shrink-0 object-contain" />
                <div>
                  <p className="font-naskh text-lg font-bold leading-snug">
                    اختر ما يشغلك، وسأجيبك بصوت ونصّ واضحين في كلّ خطوة.
                  </p>
                  <p className="mt-1 text-xs text-mute">
                    أجوبة مراجَعة مع قراءة صوتية مدمجة للمستكشف — تعمل حتى بلا إنترنت.
                  </p>
                </div>
              </div>
              <ul className="mt-4 grid gap-2">
                {BRANCHES.map((b) => (
                  <li key={b.id}>
                    <button
                      type="button"
                      onClick={() => setBranche(b.id)}
                      className="card w-full p-4 text-start transition-colors hover:border-forest"
                    >
                      <p className="text-sm font-bold">{b.titre}</p>
                      <p className="mt-0.5 text-xs text-mute">
                        {b.accroche} · {nb(questionsDeBranche(b.id).length)} أسئلة
                      </p>
                    </button>
                  </li>
                ))}
              </ul>

              <div className="mt-6">
                <p className="eyebrow mb-2">كبسولات المستكشف الصوتية في المنهجية</p>
                <AudioMourchidBloc modeMethodo />
              </div>

              <div className="mt-6">
                <p className="eyebrow mb-2">ملخّصات الدروس بصوت ونصّ المستكشف</p>
                <BibliothequeResumesLecons />
              </div>
            </>
          )}

          {branche && !question && (
            <div className="space-y-4">
              <AudioMourchidBloc brancheMourchid={branche} compact />
              <ul className="grid gap-2">
                {questionsDeBranche(branche).map((q) => (
                  <li key={q.id}>
                    <button
                      type="button"
                      onClick={() => setQuestionId(q.id)}
                      className="card w-full p-4 text-start text-sm font-bold transition-colors hover:border-forest"
                    >
                      {q.question}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {question && (
            <article className="card p-5">
              <div className="flex items-start gap-3">
                <div
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-sage-soft p-1 ring-2 transition-shadow ${
                    enLectureVoix ? 'animate-pulse ring-forest motion-reduce:animate-none' : 'ring-sage'
                  }`}
                >
                  <img src="/mascotte.webp" alt="المستكشف" className="h-10 w-10 object-contain" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-extrabold text-forest">إجابة المستكشف</p>
                  <h2 className="font-naskh mt-0.5 text-lg font-bold leading-snug">{question.question}</h2>
                </div>
              </div>

              {paroleDisponible() && (
                <div className="mt-3.5 flex flex-wrap items-center gap-2 rounded-xl border border-sage bg-sage-soft/45 px-3 py-2">
                  <button
                    type="button"
                    onClick={() =>
                      basculerLectureReponse(`${question.question}. ${question.reponse.join('. ')}`)
                    }
                    className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl px-3.5 py-1.5 text-xs font-extrabold transition-colors ${
                      enLectureVoix
                        ? 'bg-clay text-paper hover:opacity-90'
                        : 'bg-forest text-paper hover:bg-forest-deep'
                    }`}
                  >
                    {enLectureVoix ? <IcoStop /> : <IcoHautParleur />}
                    <span>{enLectureVoix ? 'إيقاف القراءة' : 'استمع بصوت المستكشف'}</span>
                  </button>
                  <span className="text-[11px] font-bold text-ink-soft">
                    {enLectureVoix ? 'المستكشف يقرأ لك الجواب الآن…' : 'قراءة صوتية فورية لهذا الجواب'}
                  </span>
                </div>
              )}

              <div className="mt-4 space-y-3 text-sm leading-relaxed text-ink">
                {question.reponse.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
              {question.lien && (
                <button
                  type="button"
                  onClick={() => onAller(question.lien!.vers)}
                  className="btn btn-primary mt-5 min-h-[44px] w-full text-sm"
                >
                  {question.lien.libelle} ←
                </button>
              )}
              {question.voirAussi && question.voirAussi.length > 0 && (
                <div className="mt-5 border-t border-line pt-3">
                  <p className="eyebrow">انظر أيضًا</p>
                  <ul className="mt-2 space-y-1.5">
                    {question.voirAussi.map((id) => {
                      const q = questionParId(id);
                      return q ? (
                        <li key={id}>
                          <button
                            type="button"
                            onClick={() => {
                              setBranche(q.branche);
                              setQuestionId(q.id);
                            }}
                            className="text-sm font-bold text-forest hover:underline"
                          >
                            {q.question}
                          </button>
                        </li>
                      ) : null;
                    })}
                  </ul>
                </div>
              )}
            </article>
          )}
        </div>
      </main>
    </div>
  );
}
