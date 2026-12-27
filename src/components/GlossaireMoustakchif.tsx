// src/components/GlossaireMoustakchif.tsx
// المعجم السقراطي السريع لـ «المستكشف» — نافذة منبثقة خفيفة:
// يكتب التلميذ مصطلحًا أو فعلًا علميًّا (بالعربية أو الفرنسية) → سؤال سقراطي واحد →
// محاولة قصيرة أو «اشرح لي» → حكم صادق في سطر واحد + التعريف الفصيح أو عقد الفعل (يُطلب / يُمنع)
// أو وسم «غير ممتحن فيه» + زر قراءة صوتية + جسر «تابع مع المستكشف».

import { useEffect, useState } from 'react';
import { useOverlayBackGuard } from '../hooks/useOverlayBackGuard';
import {
  SUGGESTIONS_GLOSSAIRE,
  chercherMotGlossaire,
  verdictEssai,
  type EntreeGlossaireMoustakchif,
  type VerdictEssai,
} from '../data/glossaireMoustakchif';
import { demanderAuMoustakchif } from '../utils/moustakchifBridge';
import { arreterVoixArabe, lireVoixArabe, paroleDisponible } from '../utils/paroleAr';
import { IcoDiscussion, IcoFermer, IcoGlossaire, IcoHautParleur, IcoRecherche } from './Icones';

interface Props {
  onFermer: () => void;
  onOuvrirLecon?: (lessonId: string) => void;
}

export default function GlossaireMoustakchif({ onFermer, onOuvrirLecon }: Props) {
  useOverlayBackGuard(true, onFermer);
  const [requete, setRequete] = useState('');
  const [entree, setEntree] = useState<EntreeGlossaireMoustakchif | null>(null);
  const [introuvable, setIntrouvable] = useState<string | null>(null);
  const [essai, setEssai] = useState('');
  const [verdict, setVerdict] = useState<VerdictEssai | null>(null);
  const [enLecture, setEnLecture] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onFermer();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      arreterVoixArabe();
    };
  }, [onFermer]);

  function lancerRecherche(terme: string) {
    arreterVoixArabe();
    setEnLecture(false);
    const propre = terme.trim();
    if (!propre) return;
    setRequete(propre);
    const trouve = chercherMotGlossaire(propre);
    if (trouve) {
      setEntree(trouve);
      setIntrouvable(null);
      setEssai('');
      setVerdict(null);
    } else {
      setEntree(null);
      setIntrouvable(propre);
      setEssai('');
      setVerdict(null);
    }
  }

  function evaluerEssai(texte: string) {
    if (!entree) return;
    setVerdict(verdictEssai(entree, texte));
  }

  function lireResultat() {
    if (!entree) return;
    if (enLecture) {
      arreterVoixArabe();
      setEnLecture(false);
      return;
    }
    const texte = [
      entree.termeAr,
      entree.definitionAr,
      entree.interditAr ?? '',
      entree.horsProgrammeNoteAr ?? '',
    ]
      .filter(Boolean)
      .join('. ');
    const ok = lireVoixArabe(texte, {
      onDebut: () => setEnLecture(true),
      onFin: () => setEnLecture(false),
    });
    if (!ok) setEnLecture(false);
  }

  function ouvrirDansTuteur(question: string) {
    arreterVoixArabe();
    onFermer();
    demanderAuMoustakchif(question, 'glossaire', 'chat');
  }

  return (
    <div
      dir="rtl"
      data-testid="glossaire-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onFermer();
      }}
      className="fixed inset-0 z-[80] flex items-end justify-center bg-black/65 p-0 backdrop-blur-sm sm:items-center sm:p-4"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="القاموس السريع للمستكشف"
        data-testid="glossaire-dialog"
        className="w-full max-h-[82vh] overflow-y-auto rounded-t-2xl border border-line bg-paper p-4 shadow-2xl sm:max-h-[80vh] sm:max-w-lg sm:rounded-2xl"
      >
      {/* الرأس */}
      <div className="flex items-center justify-between gap-2 border-b border-line pb-2.5">
        <div className="flex items-center gap-2">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-sage-soft text-forest">
            <span className="block h-4.5 w-4.5">
              <IcoGlossaire />
            </span>
          </span>
          <div>
            <h2 className="font-naskh text-sm font-black text-ink">القاموس السريع</h2>
            <p className="text-[10.5px] font-bold text-mute">
              مصطلحات المقرّر · 26 فعلًا أدائيًا · عربي/فرنسي
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onFermer}
          aria-label="إغلاق القاموس السريع"
          className="flex h-8 w-8 items-center justify-center rounded-lg text-mute transition-colors hover:bg-bg hover:text-ink"
        >
          <span className="block h-4 w-4">
            <IcoFermer />
          </span>
        </button>
      </div>

      {/* حقل البحث */}
      <form
        className="mt-3 flex gap-1.5"
        onSubmit={(e) => {
          e.preventDefault();
          lancerRecherche(requete);
        }}
      >
        <input
          type="search"
          value={requete}
          onChange={(e) => setRequete(e.target.value)}
          placeholder="ابحث عن مصطلح أو فعل (حلّل، الاستنساخ)…"
          className="field min-w-0 flex-1 py-2 text-xs"
          aria-label="ابحث في القاموس السريع"
        />
        <button
          type="submit"
          aria-label="بحث"
          className="btn btn-primary min-h-[38px] shrink-0 px-3 py-1.5 text-xs"
        >
          <span className="block h-4 w-4">
            <IcoRecherche />
          </span>
        </button>
      </form>

      {/* شرائح اقتراح سريعة */}
      {!entree && (
        <div className="mt-3">
          <p className="text-[11px] font-bold text-mute">جرّب أحد هذه المصطلحات والأفعال:</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {SUGGESTIONS_GLOSSAIRE.map((mot) => (
              <button
                key={mot}
                type="button"
                onClick={() => lancerRecherche(mot)}
                className="chip px-2.5 py-1 text-[11px]"
              >
                {mot}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* نتيجة غير موجودة */}
      {introuvable && !entree && (
        <div className="mt-3 rounded-xl border border-line bg-bg p-3 text-xs">
          <p className="font-bold text-ink">
            لم أجد «{introuvable}» في القاموس السريع مباشرة.
          </p>
          <p className="mt-1 text-ink-soft">
            يمكنك طرح السؤال الكامل في المحادثة الذكية مع «بوصلة العلوم» للبحث في جميع الدروس والمنهجية.
          </p>
          <button
            type="button"
            onClick={() => ouvrirDansTuteur(introuvable)}
            className="btn btn-secondary mt-2.5 min-h-[36px] w-full py-1.5 text-xs"
          >
            اسأل البوصلة عن «{introuvable}» ←
          </button>
        </div>
      )}

      {/* المرحلة السقراطية (قبل كشف الشرح) */}
      {entree && !verdict && (
        <div className="mt-3 space-y-2.5 rounded-2xl border border-forest/25 bg-sage-soft/45 p-3">
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <span className="font-naskh text-sm font-black text-forest">
              {entree.termeAr}
              {entree.termeFr && (
                <span dir="ltr" className="ms-1.5 text-[11px] font-bold text-mute">
                  ({entree.termeFr})
                </span>
              )}
            </span>
            {entree.type === 'verbe' && (
              <span className="mention mention--vert text-[10px]">عقد فعل بكالوريا</span>
            )}
            {entree.type === 'hors_programme' && (
              <span className="mention mention--or text-[10px]">غير ممتحن فيه</span>
            )}
          </div>

          <p className="text-xs font-bold leading-relaxed text-ink">
            {entree.questionSocratiqueAr}
          </p>

          <form
            className="space-y-2"
            onSubmit={(e) => {
              e.preventDefault();
              evaluerEssai(essai);
            }}
          >
            <input
              type="text"
              value={essai}
              onChange={(e) => setEssai(e.target.value)}
              placeholder="اكتب فكرتك في جملة قصيرة…"
              className="field bg-paper py-2 text-xs"
            />
            <div className="flex flex-wrap gap-1.5">
              <button
                type="submit"
                disabled={!essai.trim()}
                className="btn btn-primary min-h-[36px] flex-1 py-1.5 text-xs"
              >
                تحقّق من فكرتي
              </button>
              <button
                type="button"
                onClick={() => evaluerEssai('اشرح لي')}
                className="btn btn-secondary min-h-[36px] px-3 py-1.5 text-xs"
              >
                اشرح لي
              </button>
              <button
                type="button"
                onClick={() => evaluerEssai('لا أعرف')}
                className="btn btn-ghost min-h-[36px] px-2.5 py-1.5 text-xs"
              >
                لا أعرف
              </button>
            </div>
          </form>
        </div>
      )}

      {/* الحكم الصادق + الشرح المرجعي */}
      {entree && verdict && (
        <div className="mt-3 space-y-2.5">
          <div
            className={`rounded-xl border px-3 py-2 text-xs font-extrabold leading-relaxed ${
              verdict.type === 'juste'
                ? 'border-forest/30 bg-primary-soft text-forest'
                : verdict.type === 'proche'
                  ? 'border-honey-line bg-honey-soft text-honey-ink'
                  : 'border-line bg-bg text-ink'
            }`}
          >
            {verdict.messageAr}
          </div>

          <div className="rounded-2xl border border-line bg-bg p-3 text-xs leading-relaxed">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-naskh text-sm font-black text-ink">
                {entree.termeAr}
                {entree.termeFr && (
                  <span dir="ltr" className="ms-1.5 text-[11px] font-bold text-mute">
                    ({entree.termeFr})
                  </span>
                )}
              </span>
              {paroleDisponible() && (
                <button
                  type="button"
                  onClick={lireResultat}
                  className={`inline-flex h-7 items-center gap-1 rounded-lg border px-2 text-[11px] font-extrabold ${
                    enLecture
                      ? 'border-clay bg-clay-soft text-clay'
                      : 'border-line bg-paper text-ink-soft hover:border-forest hover:text-forest'
                  }`}
                >
                  <span className="block h-3.5 w-3.5">
                    <IcoHautParleur />
                  </span>
                  <span>{enLecture ? 'إيقاف' : 'استمع'}</span>
                </button>
              )}
            </div>

            {entree.type === 'hors_programme' && entree.horsProgrammeNoteAr && (
              <p className="mt-2 rounded-lg border border-honey-line bg-honey-soft px-2.5 py-1.5 text-[11px] font-extrabold text-honey-ink">
                {entree.horsProgrammeNoteAr}
              </p>
            )}

            {entree.type === 'verbe' ? (
              <div className="mt-2 space-y-1.5">
                <p className="rounded-lg border border-forest/20 bg-primary-soft/60 px-2.5 py-1.5 text-ink">
                  <strong className="text-forest">يُطلب منك: </strong>
                  {entree.exigeAr}
                </p>
                {entree.interditAr && (
                  <p className="rounded-lg border border-clay/25 bg-clay-soft/60 px-2.5 py-1.5 text-ink">
                    <strong className="text-clay">يُمنع: </strong>
                    {entree.interditAr}
                  </p>
                )}
              </div>
            ) : (
              <p className="mt-2 text-ink">{entree.definitionAr}</p>
            )}

            {entree.lessonId && entree.lessonTitreAr && onOuvrirLecon && (
              <button
                type="button"
                onClick={() => {
                  onFermer();
                  onOuvrirLecon(entree.lessonId!);
                }}
                className="mt-2.5 text-[11.5px] font-extrabold text-forest underline hover:text-forest-deep"
              >
                افتح درس «{entree.lessonTitreAr}» ←
              </button>
            )}
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setEntree(null);
                setVerdict(null);
                setRequete('');
                setEssai('');
              }}
              className="btn btn-secondary min-h-[38px] flex-1 py-1.5 text-xs"
            >
              مصطلح آخر
            </button>
            <button
              type="button"
              onClick={() => ouvrirDansTuteur(`اشرح لي ${entree.termeAr}`)}
              className="btn btn-primary min-h-[38px] flex-1 py-1.5 text-xs"
            >
              <span className="block h-4 w-4">
                <IcoDiscussion />
              </span>
              <span>تابع مع البوصلة</span>
            </button>
          </div>
        </div>
      )}

      {/* رابط دائم للمحادثة الكاملة */}
      <div className="mt-3 border-t border-line pt-2.5">
        <button
          type="button"
          onClick={() => ouvrirDansTuteur(requete.trim())}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-sage-soft/70 px-3 py-2 text-xs font-extrabold text-forest transition-colors hover:bg-forest hover:text-paper"
        >
          <span className="block h-4 w-4">
            <IcoDiscussion />
          </span>
          <span>افتح المحادثة الكاملة مع البوصلة ←</span>
        </button>
      </div>
      </div>
    </div>
  );
}
