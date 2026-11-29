// Phase 2/3/4 — affichage des illustrations et schémas du programme dans le lecteur de
// leçon et dans la Phase 5 (« الدليل الوثائقي ») du ProtocoleRunner.
//
// Deux familles de visuels, une seule règle : l'image ne porte JAMAIS de texte généré.
//  - `webp_legacy` / `webp_annote` : image muette du manuel, légendes arabes rendues ici.
//  - `svg_vectoriel` : courbes et schémas géométriques exacts, dessinés à partir de données
//    (aucune hallucination possible : valeurs, unités et formules sont écrites à la main).
//
// Les fichiers ne sont pas précachés : `loading="lazy"` + cache à la volée du Service
// Worker à la première ouverture. L'URL passe toujours par `urlIllustration`, ce qui
// permet de basculer sur Cloudflare R2 sans toucher à ce composant.
//
// Le zoom plein écran est volontairement minimal : un bouton, la touche Échap, le focus
// rendu au déclencheur à la fermeture, et la légende arabe toujours visible sous l'image.

import { Fragment, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  aDesAnnotations,
  typeVisuelDe,
  type IllustrationLecon,
} from '../data/illustrationsTypes';
import { analyserLegendeAr, type NoeudLegende } from '../utils/illustrations';
import {
  chargerIllustrationsLegacy,
  chargerSchemasSvt,
  lireIllustrationsLegacyCache,
  lireSchemasSvtCache,
} from '../utils/schemasSvtChargeur';
import { SchemaAnnoteBloc, VisuelAnnote } from './SchemaAnnote';

export const MESSAGE_HORS_LIGNE_SCHEMAS =
  'تعذّر تحميل المخطّط دون اتصال — افتح الدرس مرّة واحدة بالإنترنت لحفظه';

function rendreNoeudsLegende(noeuds: NoeudLegende[], prefixe = 'l'): ReactNode[] {
  return noeuds.map((n, i) => {
    const cle = `${prefixe}-${i}`;
    if (n.type === 'texte') return <Fragment key={cle}>{n.texte}</Fragment>;
    if (n.type === 'br') return <br key={cle} />;
    if (n.type === 'strong') return <strong key={cle}>{rendreNoeudsLegende(n.enfants, cle)}</strong>;
    if (n.type === 'em') return <em key={cle}>{rendreNoeudsLegende(n.enfants, cle)}</em>;
    return <span key={cle}>{rendreNoeudsLegende(n.enfants, cle)}</span>;
  });
}

interface Props {
  lessonId: string;
  /** Phase 5 du ProtocoleRunner : déjà dans une carte, on évite une carte imbriquée. */
  compacte?: boolean;
}

export default function IllustrationsLecon({ lessonId, compacte = false }: Props) {
  // Les schémas créés et les WebP documentaires sont chargés à la demande et mis en cache
  // au niveau module : ils ne pèsent pas sur la coquille de démarrage et ne clignotent plus.
  const [legacy, setLegacy] = useState<IllustrationLecon[]>(() => lireIllustrationsLegacyCache() ?? []);
  const [schemas, setSchemas] = useState<IllustrationLecon[]>(() => lireSchemasSvtCache() ?? []);
  const [etat, setEtat] = useState<'chargement' | 'pret' | 'erreur'>(() =>
    lireSchemasSvtCache() !== null ? 'pret' : 'chargement',
  );

  useEffect(() => {
    const legacyEnCache = lireIllustrationsLegacyCache();
    let vivant = true;
    if (legacyEnCache !== null) {
      setLegacy(legacyEnCache);
    } else {
      chargerIllustrationsLegacy()
        .then((liste) => {
          if (vivant) setLegacy(liste);
        })
        .catch(() => {
          // Ne bloque jamais l'affichage des schémas déjà résolus.
        });
    }

    const dejaEnCache = lireSchemasSvtCache();
    if (dejaEnCache !== null) {
      setSchemas(dejaEnCache);
      setEtat('pret');
      return () => {
        vivant = false;
      };
    }
    chargerSchemasSvt()
      .then((liste) => {
        if (vivant) {
          setSchemas(liste);
          setEtat('pret');
        }
      })
      .catch(() => {
        // Un échec réseau hors ligne ne bloque jamais la leçon ; on informe sobrement l'élève.
        if (vivant) setEtat('erreur');
      });
    return () => {
      vivant = false;
    };
  }, []);

  const illustrations = useMemo(
    () =>
      [...legacy, ...schemas]
        .filter((i) => i.lessonId === lessonId)
        .sort(
          (a, b) =>
            (a.docNum ?? '').localeCompare(b.docNum ?? '') || a.fichier.localeCompare(b.fichier),
        ),
    [legacy, schemas, lessonId],
  );
  const [zoom, setZoom] = useState<IllustrationLecon | null>(null);
  const boutonFermer = useRef<HTMLButtonElement>(null);
  const declencheur = useRef<HTMLButtonElement | null>(null);
  const dialogue = useRef<HTMLDivElement>(null);

  const fermer = useCallback(() => setZoom(null), []);

  useEffect(() => {
    if (!zoom) return;
    const overflowAvant = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    boutonFermer.current?.focus();

    // Piège de focus : Tab boucle sur les éléments focusables de la lightbox (fermeture,
    // bouton d'auto-test), sans jamais sortir vers la page en arrière-plan.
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

  if (illustrations.length === 0) {
    if (etat === 'chargement') {
      return (
        <section
          dir="rtl"
          aria-label="وثائق الدرس"
          aria-busy="true"
          className={compacte ? 'rounded-2xl border border-line p-3' : 'card p-4'}
        >
          <p className="eyebrow">وثائق الدرس ومخططاته</p>
          <p role="status" className="mt-2 text-xs text-mute">
            جارٍ تحميل المخطّطات…
          </p>
        </section>
      );
    }
    if (etat === 'erreur') {
      return (
        <section
          dir="rtl"
          aria-label="وثائق الدرس"
          className={compacte ? 'rounded-2xl border border-line p-3' : 'card p-4'}
        >
          <p className="eyebrow">وثائق الدرس ومخططاته</p>
          <p role="status" className="mt-2 text-xs leading-relaxed text-mute">
            {MESSAGE_HORS_LIGNE_SCHEMAS}
          </p>
        </section>
      );
    }
    return null;
  }

  const legende = (illustration: IllustrationLecon) =>
    rendreNoeudsLegende(analyserLegendeAr(illustration.legendeAr ?? illustration.titreAr));
  const contientSchemaCree = illustrations.some((i) => typeVisuelDe(i) !== 'webp_legacy');

  return (
    <section
      dir="rtl"
      aria-label="وثائق الدرس"
      className={compacte ? 'rounded-2xl border border-line p-3' : 'card p-4'}
    >
      <p className="eyebrow">وثائق الدرس ومخططاته</p>
      <p className="mt-1 text-[11px] leading-relaxed text-mute">
        صور محوّلة إلى WebP، محمّلة عند الحاجة فقط — اضغط على الصورة لتكبيرها (Esc للإغلاق) — في انتظار مراجعة أستاذ.
      </p>
      {contientSchemaCree && (
        <p className="mt-1 text-[11px] leading-relaxed text-mute">
          المخططات المُعادة الرسم: كل الأرقام والوحدات والعناوين مكتوبة داخل التطبيق باتجاه عربي سليم، ولا يوجد أي نص مولّد داخل الصورة.
        </p>
      )}
      {etat === 'erreur' && (
        <p role="status" className="mt-2 rounded-xl border border-line bg-cream/60 px-3 py-2 text-xs leading-relaxed text-mute">
          {MESSAGE_HORS_LIGNE_SCHEMAS}
        </p>
      )}

      <div className="mt-3 space-y-4">
        {illustrations.map((illustration) => (
          <figure
            key={illustration.id}
            dir="rtl"
            className="overflow-hidden rounded-2xl border border-line bg-paper"
          >
            {/* Fond neutre clair : les schémas ont des traits noirs, même en thème sombre.
                Un visuel annoté n'est PAS enveloppé dans un bouton : ses pastilles sont
                cliquables (HTML valide + navigation clavier naturelle). Le zoom a son
                propre bouton. */}
            {aDesAnnotations(illustration) ? (
              <div className="fond-schema-clair block w-full border-0 p-0">
                <SchemaAnnoteBloc illustration={illustration} compacte={compacte} />
              </div>
            ) : (
              <button
                type="button"
                onClick={(e) => {
                  declencheur.current = e.currentTarget;
                  setZoom(illustration);
                }}
                aria-label={`تكبير الوثيقة: ${illustration.titreAr}`}
                className="fond-schema-clair block w-full cursor-zoom-in border-0 p-0"
              >
                <VisuelAnnote illustration={illustration} />
              </button>
            )}
            <figcaption className="border-t border-line px-3 py-2 text-[12px] leading-relaxed text-ink-soft">
              <p>{legende(illustration)}</p>
              <div className="mt-1 flex justify-start">
                <button
                  type="button"
                  onClick={(e) => {
                    declencheur.current = e.currentTarget;
                    setZoom(illustration);
                  }}
                  aria-label={`تكبير الصورة: ${illustration.titreAr}`}
                  className="rounded-lg border border-line bg-paper px-2.5 py-1 text-[11px] font-bold text-forest hover:bg-sage-soft"
                >
                  تكبير الصورة
                </button>
              </div>
            </figcaption>
            {illustration.statut === 'a_valider_enseignant' && (
              <p className="border-t border-line bg-sage-soft px-3 py-1.5 text-[10px] font-bold text-forest">
                في انتظار مراجعة أستاذ · لم يُعتمد بعد
              </p>
            )}
          </figure>
        ))}
      </div>

      {zoom && (
        <div
          ref={dialogue}
          role="dialog"
          aria-modal="true"
          aria-label={`عرض مكبّر: ${zoom.titreAr}`}
          aria-describedby="legende-illustration-zoom"
          dir="rtl"
          className="fixed inset-0 z-50 flex flex-col items-center justify-start gap-2.5 bg-black/85 p-3 sm:p-5"
          onClick={(e) => {
            if (e.target === e.currentTarget) fermer();
          }}
        >
          <div className="flex w-full max-w-5xl shrink-0 items-center justify-between gap-3 rounded-2xl bg-paper px-3.5 py-2.5 text-ink shadow-lg">
            <p className="truncate text-sm font-extrabold">{zoom.titreAr}</p>
            <button
              ref={boutonFermer}
              type="button"
              onClick={fermer}
              aria-label="إغلاق التكبير"
              className="shrink-0 rounded-xl border border-line bg-bg px-3 py-1.5 text-xs font-extrabold text-ink hover:border-forest"
            >
              ✕ إغلاق (Esc)
            </button>
          </div>

          <div
            className="fond-schema-clair min-h-0 w-full max-w-5xl flex-1 overflow-y-auto rounded-2xl p-3 sm:p-5 shadow-2xl"
          >
            {aDesAnnotations(zoom) ? (
              <SchemaAnnoteBloc illustration={zoom} compacte={compacte} variante="zoom" />
            ) : (
              <div className="flex justify-center">
                <VisuelAnnote illustration={zoom} variante="zoom" />
              </div>
            )}
            <div
              id="legende-illustration-zoom"
              dir="rtl"
              className="mt-4 border-t border-line pt-3 text-center text-sm leading-relaxed"
            >
              <p>{legende(zoom)}</p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
