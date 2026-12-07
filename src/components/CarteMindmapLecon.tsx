// بطاقة درس مصوّرة بالإنفوغرافيك داخل الخريطة الذهنية — تجمع بين صورة توضيحية مضغوطة
// بصيغة WebP ومقارنة بصرية و٣ نقاط مركّزة للحفظ وفخّ البكالوريا، مع نافذة تكبير ميسّرة الوصول.

import { useCallback, useEffect, useRef, useState } from 'react';
import { Bookmark, Check, Download } from 'lucide-react';
import type { InfographieMindmap } from '../data/mindmapInfographies';
import { titreLecon } from '../data/programme';
import { urlMindmapInfographie } from '../utils/illustrations';
import { sauvegarderImageLocale } from '../utils/exportCarteImage';
import { nb } from '../utils/dates';
import { IcoRecherche, IcoVerifie, IcoVerrou } from './Icones';

interface Props {
  info: InfographieMindmap;
  fait: boolean;
  verrouille: boolean;
  favori?: boolean;
  onBasculerFavori?: () => void;
  onOuvrirLecon: () => void;
}

export default function CarteMindmapLecon({
  info,
  fait,
  verrouille,
  favori = false,
  onBasculerFavori,
  onOuvrirLecon,
}: Props) {
  const [zoom, setZoom] = useState(false);
  const [statutImage, setStatutImage] = useState<'idle' | 'ok'>('idle');
  const boutonFermer = useRef<HTMLButtonElement>(null);
  const declencheur = useRef<HTMLButtonElement | null>(null);
  const dialogue = useRef<HTMLDivElement>(null);

  const fermer = useCallback(() => setZoom(false), []);

  useEffect(() => {
    if (!zoom) return;
    const overflowAvant = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    boutonFermer.current?.focus();

    const auClavier = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        fermer();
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
      declencheur.current?.focus();
    };
  }, [zoom, fermer]);

  const urlImage = urlMindmapInfographie(info.fichier);
  const titreOfficiel = titreLecon(info.lessonId);

  return (
    <article
      id={`carte-mindmap-${info.lessonId}`}
      dir="rtl"
      className={`overflow-hidden rounded-2xl border bg-paper transition-colors ${
        fait ? 'border-forest/40' : 'border-line'
      }`}
    >
      {/* شريط عنوان البطاقة وحالتها */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-cream/60 px-3.5 py-2.5">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded-full bg-gold-soft px-2 py-0.5 text-[10px] font-extrabold text-honey-ink">
              {info.badgeTypeAr}
            </span>
            {fait ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-sage px-2 py-0.5 text-[10px] font-extrabold text-forest-deep">
                <span className="block h-3.5 w-3.5 shrink-0 text-forest">
                  <IcoVerifie />
                </span>
                منجَز
              </span>
            ) : verrouille ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-line/70 px-2 py-0.5 text-[10px] font-bold text-mute">
                <span className="block h-3.5 w-3.5 shrink-0">
                  <IcoVerrou />
                </span>
                معاينة بصرية قبل الفتح
              </span>
            ) : (
              <span className="rounded-full bg-sage-soft px-2 py-0.5 text-[10px] font-extrabold text-forest">
                متاح للدراسة
              </span>
            )}
          </div>
          <h3 className="mt-1 text-sm font-extrabold leading-snug text-ink">{titreOfficiel}</h3>
        </div>
      </div>

      {/* صورة الإنفوغرافيك المضغوطة (WebP) */}
      <div className="p-3 pb-0">
        <button
          type="button"
          onClick={(e) => {
            declencheur.current = e.currentTarget;
            setZoom(true);
          }}
          aria-label={`تكبير إنفوغرافيك: ${info.titreAr}`}
          className="fond-schema-clair group relative block w-full cursor-zoom-in overflow-hidden rounded-xl border border-line p-1.5 text-right transition-shadow hover:shadow-sm"
        >
          <img
            src={urlImage}
            alt={info.altAr}
            width={info.largeur}
            height={info.hauteur}
            loading="lazy"
            decoding="async"
            className="h-auto w-full rounded-lg object-contain"
          />
          <span className="mt-1.5 flex items-center justify-between gap-2 px-1 text-[11px] font-bold text-forest">
            <span>{info.titreAr}</span>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-line bg-paper px-2 py-0.5 text-[10px] font-extrabold text-forest-deep group-hover:bg-sage-soft">
              <span className="block h-3.5 w-3.5 shrink-0">
                <IcoRecherche />
              </span>
              تكبير
            </span>
          </span>
        </button>
      </div>

      {/* خلاصة البطاقة: السؤال + المقارنة + ٣ نقاط + الفخّ */}
      <div className="space-y-3 p-3.5">
        <div className="rounded-xl border border-line bg-cream/70 px-3 py-2">
          <p className="text-[10px] font-extrabold text-forest">السؤال المحوري</p>
          <p className="mt-0.5 text-xs font-bold leading-relaxed text-ink">{info.sousTitreAr}</p>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <div className="rounded-xl border border-sage bg-sage-soft/60 px-3 py-2.5">
            <p className="text-xs font-extrabold text-forest-deep">{info.comparaison.etiquetteA}</p>
            <ul className="mt-1.5 space-y-1">
              {info.comparaison.pointsA.map((point, idx) => (
                <li key={idx} className="flex items-start gap-1.5 text-[11.5px] font-semibold leading-relaxed text-ink">
                  <span aria-hidden className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-forest" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-honey-line/80 bg-gold-soft/55 px-3 py-2.5">
            <p className="text-xs font-extrabold text-honey-ink">{info.comparaison.etiquetteB}</p>
            <ul className="mt-1.5 space-y-1">
              {info.comparaison.pointsB.map((point, idx) => (
                <li key={idx} className="flex items-start gap-1.5 text-[11.5px] font-semibold leading-relaxed text-ink">
                  <span aria-hidden className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div>
          <p className="text-[10px] font-extrabold text-forest">٣ نقاط سريعة للتذكّر</p>
          <ol className="mt-1.5 space-y-1.5">
            {info.pointsClesAr.map((point, i) => (
              <li
                key={i}
                className="flex items-start gap-2 rounded-xl border border-line bg-cream/40 px-2.5 py-2 text-[12px] font-bold leading-relaxed text-ink"
              >
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sage text-[11px] font-black text-forest-deep">
                  {nb(i + 1)}
                </span>
                <span>{point}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="rounded-xl border border-honey-line/80 bg-gold-soft/50 px-3 py-2">
          <p className="text-[10px] font-extrabold text-honey-ink">فخّ البكالوريا</p>
          <p className="mt-0.5 text-[11.5px] font-bold leading-relaxed text-ink">{info.piegeBacAr}</p>
        </div>

        {/* شريط الإجراءات */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-2.5">
          {verrouille ? (
            <button
              type="button"
              disabled
              className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-xl border border-line bg-cream px-3 py-2 text-xs font-bold text-mute"
            >
              <span className="block h-3.5 w-3.5 shrink-0">
                <IcoVerrou />
              </span>
              أكمل الدرس السابق لفتح التمارين
            </button>
          ) : (
            <button
              type="button"
              onClick={onOuvrirLecon}
              className="btn-mini border-forest/30 bg-sage-soft text-forest-deep hover:bg-sage"
            >
              {fait ? 'مراجعة الدرس التفاعلي' : 'افتح الدرس الآن'}
            </button>
          )}

          <div className="flex flex-wrap items-center gap-1.5">
            {onBasculerFavori && (
              <button
                type="button"
                data-testid={`mindmap-bookmark-${info.lessonId}`}
                aria-pressed={favori}
                aria-label={favori ? `إزالة من المفضّلة: ${titreOfficiel}` : `حفظ للمراجعة: ${titreOfficiel}`}
                onClick={onBasculerFavori}
                className={`btn-mini ${
                  favori ? 'border-honey-line bg-honey-soft/65 text-honey-ink' : ''
                }`}
              >
                <span className="block h-3.5 w-3.5 shrink-0">
                  <Bookmark
                    className={`h-full w-full ${favori ? 'fill-current' : ''}`}
                    aria-hidden="true"
                  />
                </span>
                <span>{favori ? 'محفوظة للمراجعة' : 'حفظ للمراجعة'}</span>
              </button>
            )}

            <button
              type="button"
              data-testid={`mindmap-save-img-${info.lessonId}`}
              aria-label={`حفظ صورة بطاقة: ${titreOfficiel}`}
              onClick={async () => {
                const res = await sauvegarderImageLocale(
                  urlImage,
                  `bousala-${info.id}.webp`,
                );
                if (res === 'downloaded') {
                  setStatutImage('ok');
                  window.setTimeout(() => setStatutImage('idle'), 2800);
                }
              }}
              className="btn-mini"
            >
              <span className="block h-3.5 w-3.5 shrink-0 text-forest">
                {statutImage === 'ok' ? (
                  <Check className="h-full w-full" aria-hidden="true" />
                ) : (
                  <Download className="h-full w-full" aria-hidden="true" />
                )}
              </span>
              <span>{statutImage === 'ok' ? 'تمّ الحفظ ✓' : 'حفظ كصورة'}</span>
            </button>

            <button
              type="button"
              onClick={(e) => {
                declencheur.current = e.currentTarget;
                setZoom(true);
              }}
              aria-label={`عرض مكبّر لبطاقة: ${titreOfficiel}`}
              className="btn-mini"
            >
              <span className="block h-3.5 w-3.5 shrink-0 text-forest">
                <IcoRecherche />
              </span>
              تكبير البطاقة
            </button>
          </div>
        </div>
      </div>

      {/* نافذة التكبير الميسّرة الوصول */}
      {zoom && (
        <div
          ref={dialogue}
          role="dialog"
          aria-modal="true"
          aria-label={`عرض مكبّر: ${info.titreAr}`}
          aria-describedby={`legende-mindmap-${info.lessonId}`}
          dir="rtl"
          className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-3 overflow-y-auto bg-black/85 p-3 sm:p-6"
          onClick={(e) => {
            if (e.target === e.currentTarget) fermer();
          }}
        >
          <button
            ref={boutonFermer}
            type="button"
            onClick={fermer}
            aria-label="إغلاق التكبير"
            className="fond-schema-clair fixed left-3 top-3 z-10 rounded-xl px-3 py-2 text-sm font-bold shadow-lg sm:left-6 sm:top-6"
          >
            إغلاق
          </button>

          <div className="fond-schema-clair my-auto w-full max-w-4xl overflow-hidden rounded-2xl p-3 shadow-2xl">
            <img
              src={urlImage}
              alt={info.altAr}
              width={info.largeur}
              height={info.hauteur}
              className="mx-auto max-h-[65dvh] w-full rounded-xl object-contain"
            />
            <div id={`legende-mindmap-${info.lessonId}`} className="mt-3 space-y-2 border-t border-line pt-3 text-right">
              <p className="text-sm font-extrabold text-forest-deep">{info.titreAr}</p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <div className="rounded-xl border border-line bg-paper p-2.5">
                  <p className="text-xs font-extrabold text-forest">{info.comparaison.etiquetteA}</p>
                  <p className="mt-1 text-xs leading-relaxed text-ink">
                    {info.comparaison.pointsA.join(' · ')}
                  </p>
                </div>
                <div className="rounded-xl border border-line bg-paper p-2.5">
                  <p className="text-xs font-extrabold text-honey-ink">{info.comparaison.etiquetteB}</p>
                  <p className="mt-1 text-xs leading-relaxed text-ink">
                    {info.comparaison.pointsB.join(' · ')}
                  </p>
                </div>
              </div>
              <p className="text-xs font-bold leading-relaxed text-ink">{info.piegeBacAr}</p>
            </div>
          </div>
        </div>
      )}
    </article>
  );
}
