// قارئ البطاقات البصرية بنمط «1 بطاقة = 1 شاشة» مع 3 تبويبات مصغّرة:
// 1) الزبدة  2) فخّ الباك  3) اختبر نفسك (استرجاع نشط مع تقييم ذاتي فوري).
// شريط علوي رفيع + منطقة صورة بيضاء في الفاتح والداكن + شريط تنقّل سفلي ثابت.

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { InfographieMindmap } from '../../data/mindmapInfographies';
import { titreLecon, UNITE_PAR_ID } from '../../data/programme';
import { urlMindmapInfographie } from '../../utils/illustrations';
import { nb } from '../../utils/dates';
import type {
  ProgressionCartesVisuelles,
  StatutCarteVisuelle,
} from '../../utils/visualCardsProgress';
import { IcoRecherche } from '../Icones';

type OngletLecteur = 'zoubda' | 'piege' | 'quiz';

interface Props {
  cartes: InfographieMindmap[];
  indexActif: number;
  titreContexte: string;
  progression: ProgressionCartesVisuelles;
  onChangerIndex: (index: number) => void;
  onRetour: () => void;
  onEvaluer: (cardId: string, status: StatutCarteVisuelle) => void;
  onOuvrirLecon?: (lessonId: string) => void;
}

export default function VisualCardReader({
  cartes,
  indexActif,
  titreContexte,
  progression,
  onChangerIndex,
  onRetour,
  onEvaluer,
  onOuvrirLecon,
}: Props) {
  const indexSur = Math.max(0, Math.min(cartes.length - 1, indexActif));
  const carte = cartes[indexSur];
  const [onglet, setOnglet] = useState<OngletLecteur>('zoubda');
  const [reponseRevelee, setReponseRevelee] = useState(false);
  const [zoom, setZoom] = useState(false);
  const boutonFermer = useRef<HTMLButtonElement>(null);
  const declencheurZoom = useRef<HTMLButtonElement | null>(null);
  const dialogue = useRef<HTMLDivElement>(null);

  // إعادة ضبط حالة التبويب والكشف عند الانتقال إلى بطاقة أخرى
  useEffect(() => {
    setOnglet('zoubda');
    setReponseRevelee(false);
    setZoom(false);
  }, [carte?.id]);

  const fermerZoom = useCallback(() => setZoom(false), []);

  useEffect(() => {
    if (!zoom) return;
    const overflowAvant = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    boutonFermer.current?.focus();

    const auClavier = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        fermerZoom();
        return;
      }
      if (e.key !== 'Tab') return;
      const focusables = dialogue.current?.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
      );
      if (!focusables || focusables.length === 0) return;
      const premier = focusables[0];
      const dernier = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === premier) {
        e.preventDefault();
        dernier.focus();
      } else if (!e.shiftKey && document.activeElement === dernier) {
        e.preventDefault();
        premier.focus();
      }
    };

    document.addEventListener('keydown', auClavier);
    return () => {
      document.removeEventListener('keydown', auClavier);
      document.body.style.overflow = overflowAvant;
      declencheurZoom.current?.focus();
    };
  }, [zoom, fermerZoom]);

  // بطاقات شقيقة لنفس الدرس (في حال وجود صورتين/ملخصين لدرس واحد)
  const freresLecon = useMemo(() => {
    if (!carte) return [];
    return cartes
      .map((c, idx) => ({ carte: c, idx }))
      .filter((entry) => entry.carte.lessonId === carte.lessonId);
  }, [cartes, carte]);

  if (!carte) return null;

  const urlImage = urlMindmapInfographie(carte.fichier);
  const titreOfficiel = titreLecon(carte.lessonId);
  const unite = UNITE_PAR_ID[carte.uniteId];
  const statut = progression[carte.id]?.status;
  const aPrecedent = indexSur > 0;
  const aSuivant = indexSur < cartes.length - 1;
  const questionQuiz = carte.sousTitreAr?.trim()
    ? carte.sousTitreAr
    : `ما أهم ما يجب تذكّره حول: ${carte.titreAr}؟`;

  return (
    <div dir="rtl" className="flex flex-col gap-2.5" data-testid="visual-card-reader">
      {/* 1. شريط علوي رفيع: زر العودة + عنوان الوحدة + عدّاد + شريط تقدّم */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onRetour}
            className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-xl border border-line bg-paper px-2.5 py-1 text-xs font-extrabold text-forest-deep transition hover:bg-sage-soft"
          >
            <span aria-hidden>→</span>
            <span>القائمة</span>
          </button>

          <p className="min-w-0 flex-1 truncate text-center text-xs font-extrabold text-ink">
            {titreContexte}
          </p>

          <span
            data-testid="reader-counter"
            className="tnum shrink-0 rounded-full bg-sage-soft px-2.5 py-0.5 text-[11px] font-extrabold text-forest-deep"
          >
            {nb(indexSur + 1)} / {nb(cartes.length)}
          </span>
        </div>

        {/* شريط تقدّم مقسّم (أو رفيع إذا تجاوز العدد 12) */}
        {cartes.length <= 12 ? (
          <div className="flex items-center gap-1" aria-hidden="true">
            {cartes.map((c, idx) => (
              <span
                key={c.id}
                className={`h-1 flex-1 rounded-full transition-colors ${
                  idx === indexSur
                    ? 'bg-forest'
                    : progression[c.id]?.status === 'mastered'
                      ? 'bg-emerald-400'
                      : progression[c.id]?.status === 'review'
                        ? 'bg-amber-400'
                        : 'bg-line'
                }`}
              />
            ))}
          </div>
        ) : (
          <div className="h-1 w-full overflow-hidden rounded-full bg-line" aria-hidden="true">
            <div
              className="h-full origin-right bg-forest transition-all duration-200"
              style={{ width: `${Math.round(((indexSur + 1) / cartes.length) * 100)}%` }}
            />
          </div>
        )}

        {/* محوّل فوري إذا ضمّ الدرس الواحد أكثر من شكل/بطاقة */}
        {freresLecon.length > 1 && (
          <div className="flex items-center justify-center gap-2" role="tablist" aria-label="أشكال الدرس">
            {freresLecon.map((entry, pos) => {
              const actif = entry.idx === indexSur;
              return (
                <button
                  key={entry.carte.id}
                  type="button"
                  role="tab"
                  aria-selected={actif}
                  onClick={() => onChangerIndex(entry.idx)}
                  className={`rounded-full border px-3 py-1 text-[11px] font-extrabold transition ${
                    actif
                      ? 'border-forest bg-forest text-paper'
                      : 'border-line bg-paper text-ink hover:bg-sage-soft'
                  }`}
                >
                  الشكل {nb(pos + 1)} / {nb(freresLecon.length)}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* عنوان البطاقة النشطة وحالتها */}
      <div className="flex items-center justify-between gap-2 px-0.5">
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-sm font-extrabold leading-snug text-ink">
            {carte.titreAr}
          </h2>
          <p className="truncate text-[11px] font-medium text-mute">
            {unite ? `و${nb(unite.numero)} · ` : ''}
            {titreOfficiel}
          </p>
        </div>
        {statut === 'mastered' && (
          <span className="shrink-0 rounded-full bg-sage-soft px-2 py-0.5 text-[10px] font-extrabold text-forest-deep">
            ✓ مضبوطة
          </span>
        )}
        {statut === 'review' && (
          <span className="shrink-0 rounded-full bg-gold-soft px-2 py-0.5 text-[10px] font-extrabold text-honey-ink">
            ↻ للمراجعة
          </span>
        )}
      </div>

      {/* 2. منطقة الصورة (الملكة — خلفية بيضاء في الفاتح والداكن، صفر invert، زر تكبير واحد) */}
      <div className="fond-schema-clair relative overflow-hidden rounded-xl border border-line p-1.5">
        <button
          type="button"
          onClick={(e) => {
            declencheurZoom.current = e.currentTarget;
            setZoom(true);
          }}
          aria-label={`تكبير المخطط: ${carte.titreAr}`}
          className="block w-full cursor-zoom-in rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
        >
          <img
            src={urlImage}
            alt={carte.altAr}
            width={carte.largeur}
            height={carte.hauteur}
            decoding="async"
            className="mx-auto max-h-[34vh] w-full rounded-lg object-contain sm:max-h-[40vh]"
          />
        </button>

        <button
          type="button"
          onClick={(e) => {
            declencheurZoom.current = e.currentTarget;
            setZoom(true);
          }}
          className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 rounded-lg border border-line bg-white/95 px-2 py-1 text-[10px] font-extrabold text-slate-800 shadow-sm hover:bg-slate-50"
        >
          <span className="block h-3 w-3 shrink-0">
            <IcoRecherche />
          </span>
          <span>تكبير</span>
        </button>
      </div>

      {/* 3. ثلاثة تبويبات مصغّرة بدل تكديس الكتل الطويلة */}
      <div
        role="tablist"
        aria-label="أقسام البطاقة"
        className="grid grid-cols-3 gap-1.5 rounded-xl border border-line bg-cream/70 p-1"
      >
        {(
          [
            { id: 'zoubda', label: 'الزبدة' },
            { id: 'piege', label: '⚠️ فخّ الباك' },
            { id: 'quiz', label: '🧠 اختبر نفسك' },
          ] as const
        ).map((tab) => {
          const actif = onglet === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={actif}
              onClick={() => {
                setOnglet(tab.id);
                if (tab.id !== 'quiz') setReponseRevelee(false);
              }}
              className={`min-h-[38px] rounded-lg px-2 py-1.5 text-xs font-extrabold transition-colors ${
                actif
                  ? 'bg-paper text-forest-deep shadow-sm ring-1 ring-line'
                  : 'text-mute hover:text-ink'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* محتوى التبويب النشط */}
      <div className="rounded-xl border border-line bg-paper p-3" data-testid={`reader-panel-${onglet}`}>
        {onglet === 'zoubda' && (
          <div className="space-y-2.5">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <div className="rounded-lg border border-sage bg-sage-soft/55 px-2.5 py-2">
                <p className="text-[11px] font-extrabold text-forest-deep">
                  {carte.comparaison.etiquetteA}
                </p>
                <ul className="mt-1 space-y-0.5">
                  {carte.comparaison.pointsA.map((point, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-1.5 text-[11.5px] font-semibold leading-snug text-ink"
                    >
                      <span aria-hidden className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-forest" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-lg border border-honey-line/80 bg-gold-soft/50 px-2.5 py-2">
                <p className="text-[11px] font-extrabold text-honey-ink">
                  {carte.comparaison.etiquetteB}
                </p>
                <ul className="mt-1 space-y-0.5">
                  {carte.comparaison.pointsB.map((point, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-1.5 text-[11.5px] font-semibold leading-snug text-ink"
                    >
                      <span aria-hidden className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div>
              <p className="text-[10px] font-extrabold text-forest">٣ نقاط سريعة للتذكّر</p>
              <ol className="mt-1 space-y-1">
                {carte.pointsClesAr.map((point, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2 rounded-lg bg-cream/60 px-2.5 py-1.5 text-[11.5px] font-bold leading-snug text-ink"
                  >
                    <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-sage text-[10px] font-black text-forest-deep">
                      {nb(i + 1)}
                    </span>
                    <span>{point}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        )}

        {onglet === 'piege' && (
          <div className="space-y-2.5">
            <div className="rounded-xl border border-honey-line bg-gold-soft/60 p-3">
              <p className="text-[11px] font-extrabold text-honey-ink">⚠️ فخّ البكالوريا</p>
              <p className="mt-1 text-[13px] font-bold leading-relaxed text-ink">
                {carte.piegeBacAr}
              </p>
            </div>

            <div className="rounded-xl border border-line bg-cream/60 p-3">
              <p className="text-[10px] font-extrabold text-forest">السؤال المحوري</p>
              <p className="mt-1 text-xs font-bold leading-relaxed text-ink">{questionQuiz}</p>
            </div>
          </div>
        )}

        {onglet === 'quiz' && (
          <div className="space-y-3">
            <div className="rounded-xl border border-line bg-cream/60 p-3">
              <p className="text-[10px] font-extrabold text-forest">
                فكّر لـ ١٥ ثانية قبل كشف الجواب
              </p>
              <p className="mt-1 text-[13px] font-extrabold leading-relaxed text-ink">
                {questionQuiz}
              </p>
            </div>

            {!reponseRevelee ? (
              <button
                type="button"
                onClick={() => setReponseRevelee(true)}
                className="flex min-h-[44px] w-full items-center justify-center rounded-xl bg-forest px-4 py-2.5 text-sm font-extrabold text-paper transition hover:bg-forest-deep active:scale-[0.99]"
              >
                اكشف الجواب ←
              </button>
            ) : (
              <div className="space-y-2.5" data-testid="quiz-revealed-answer">
                <ol className="space-y-1">
                  {carte.pointsClesAr.map((point, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2 rounded-lg bg-sage-soft/50 px-2.5 py-1.5 text-[11.5px] font-bold leading-snug text-ink"
                    >
                      <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-sage text-[10px] font-black text-forest-deep">
                        {nb(i + 1)}
                      </span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ol>

                <div className="rounded-lg border border-honey-line/80 bg-gold-soft/55 px-2.5 py-2">
                  <p className="text-[10px] font-extrabold text-honey-ink">فخّ البكالوريا</p>
                  <p className="mt-0.5 text-[11.5px] font-bold leading-snug text-ink">
                    {carte.piegeBacAr}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onEvaluer(carte.id, 'mastered')}
                    className={`flex min-h-[44px] items-center justify-center rounded-xl border px-3 py-2 text-xs font-extrabold transition ${
                      statut === 'mastered'
                        ? 'border-forest bg-forest text-paper'
                        : 'border-forest/40 bg-sage-soft text-forest-deep hover:bg-sage'
                    }`}
                  >
                    ✓ ضبطتها
                  </button>
                  <button
                    type="button"
                    onClick={() => onEvaluer(carte.id, 'review')}
                    className={`flex min-h-[44px] items-center justify-center rounded-xl border px-3 py-2 text-xs font-extrabold transition ${
                      statut === 'review'
                        ? 'border-amber-600 bg-amber-600 text-white'
                        : 'border-honey-line bg-gold-soft text-honey-ink hover:bg-gold-soft/80'
                    }`}
                  >
                    ↻ أراجعها لاحقًا
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* 4. شريط التنقّل السفلي الثابت (ارتفاع لمس ≥ 44px) + رابط ثانوي لفتح الدرس */}
      <div className="sticky bottom-0 z-10 -mx-1 rounded-xl border border-line bg-paper/95 p-2 shadow-sm backdrop-blur-sm">
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={!aPrecedent}
            onClick={() => aPrecedent && onChangerIndex(indexSur - 1)}
            className="flex min-h-[44px] flex-1 items-center justify-center rounded-xl border border-line bg-cream px-3 py-2 text-xs font-extrabold text-ink transition hover:bg-sage-soft disabled:cursor-not-allowed disabled:opacity-40"
          >
            السابق
          </button>
          <button
            type="button"
            disabled={!aSuivant}
            onClick={() => aSuivant && onChangerIndex(indexSur + 1)}
            className="flex min-h-[44px] flex-1 items-center justify-center rounded-xl bg-forest px-3 py-2 text-xs font-extrabold text-paper transition hover:bg-forest-deep disabled:cursor-not-allowed disabled:opacity-40"
          >
            التالي ←
          </button>
        </div>

        {onOuvrirLecon && (
          <div className="mt-1.5 text-center">
            <button
              type="button"
              onClick={() => onOuvrirLecon(carte.lessonId)}
              className="text-[11px] font-bold text-forest underline decoration-forest/40 underline-offset-2 hover:text-forest-deep"
            >
              افتح الدرس والتمارين
            </button>
          </div>
        )}
      </div>

      {/* نافذة التكبير الميسّرة الوصول */}
      {zoom && (
        <div
          ref={dialogue}
          role="dialog"
          aria-modal="true"
          aria-label={`عرض مكبّر: ${carte.titreAr}`}
          dir="rtl"
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-3 overflow-y-auto bg-black/85 p-3 sm:p-6"
          onClick={(e) => {
            if (e.target === e.currentTarget) fermerZoom();
          }}
        >
          <button
            ref={boutonFermer}
            type="button"
            onClick={fermerZoom}
            aria-label="إغلاق التكبير"
            className="fond-schema-clair fixed left-3 top-3 z-10 min-h-[40px] rounded-xl px-3.5 py-2 text-sm font-bold shadow-lg sm:left-6 sm:top-6"
          >
            إغلاق
          </button>

          <div className="fond-schema-clair my-auto w-full max-w-4xl overflow-hidden rounded-2xl p-3 shadow-2xl">
            <img
              src={urlImage}
              alt={carte.altAr}
              width={carte.largeur}
              height={carte.hauteur}
              className="mx-auto max-h-[75dvh] w-full rounded-xl object-contain"
            />
            <p className="mt-2.5 text-center text-xs font-extrabold text-forest-deep">
              {carte.titreAr}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
