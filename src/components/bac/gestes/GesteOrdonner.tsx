// حركة 2: بنّاء السلسلة / الجملة باللمس (شظايا قصيرة + دخلاء فخّ + منطقة تجميع علوية)، <= 170 سطرًا.
import { useMemo, useState } from 'react';
import { nb } from '../../../utils/dates';
import { sonClic, sonFaux, sonJuste } from '../../../utils/son';
import { BdiLtr, ScientificText } from '../../BdiLtr';
import type { ResultatAtelier } from '../ateliers/types';
import { melangerListe, type ErreurGestePayload, type GesteOrdonnerConfig, type GesteOrdonnerItem } from './types';

interface Props {
  config: GesteOrdonnerConfig;
  onErreur: (payload: ErreurGestePayload) => void;
  onTermine: (res?: ResultatAtelier) => void;
}

interface CartePool {
  item: GesteOrdonnerItem;
  targetIdx: number;
}

export default function GesteOrdonner({ config, onErreur, onTermine }: Props) {
  const distractors = useMemo(() => config.distractors ?? [], [config.distractors]);
  const cartes = useMemo<CartePool[]>(() => {
    const raw: CartePool[] = [
      ...config.items.map((item, targetIdx) => ({ item, targetIdx })),
      ...distractors.map((item) => ({ item, targetIdx: -1 })),
    ];
    const mixed = melangerListe(raw, config.id);
    if (mixed.length > 1 && mixed.slice(0, config.items.length).every((x, i) => x.targetIdx === i)) {
      [mixed[0], mixed[mixed.length - 1]] = [mixed[mixed.length - 1], mixed[0]];
    }
    return mixed;
  }, [config.items, distractors, config.id]);

  const [ordreValide, setOrdreValide] = useState<string[]>([]);
  const [essaisParPos, setEssaisParPos] = useState<Record<number, number>>({});
  const [fauxId, setFauxId] = useState<string | null>(null);
  const [erreurAr, setErreurAr] = useState<string | null>(null);

  const attendu = config.items[ordreValide.length];
  const termine = ordreValide.length === config.items.length;
  const estChaine = config.mode === 'chaine' || distractors.length > 0;

  function toucherCarte(carte: CartePool) {
    const { item, targetIdx } = carte;
    if (termine || ordreValide.includes(item.id)) return;
    const pos = ordreValide.length;
    setEssaisParPos((prev) => ({ ...prev, [pos]: (prev[pos] ?? 0) + 1 }));

    if (targetIdx !== -1 && attendu && item.id === attendu.id) {
      sonJuste();
      setFauxId(null);
      setErreurAr(null);
      setOrdreValide((prev) => [...prev, item.id]);
      return;
    }
    sonFaux();
    setFauxId(item.id);
    setErreurAr(item.whyAr);
    onErreur({
      cleSuffixe: `${config.id}:${item.id}`,
      competence: config.competence,
      titre: config.titre,
      detail: item.whyAr,
      piege: item.texte,
    });
  }

  function retirerDepuisZone(indexDansZone: number) {
    if (termine) return;
    sonClic();
    setFauxId(null);
    setErreurAr(null);
    setOrdreValide((prev) => prev.slice(0, indexDansZone));
  }

  const cartesPlaces = ordreValide
    .map((id) => config.items.find((it) => it.id === id))
    .filter((it): it is GesteOrdonnerItem => Boolean(it));

  return (
    <div data-testid={`geste-ordonner-${config.id}`} data-geste="ordonner" data-mode={estChaine ? 'chaine' : 'plan'} className="space-y-3">
      <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-[var(--studio-ink-muted)]">
        <span>{config.consigne}</span>
        <span className="tnum shrink-0 font-black text-[var(--studio-emerald)]">
          <BdiLtr>{`${nb(ordreValide.length)}/${nb(config.items.length)}`}</BdiLtr>
        </span>
      </div>

      {/* منطقة التجميع العلوية (المسّ بطاقة موضوعة لإزالتها) */}
      <div data-testid="ordonner-zone-assemblage" className="min-h-[58px] rounded-2xl border border-dashed border-emerald-500/45 bg-[var(--studio-surface-muted)]/55 p-2.5">
        {cartesPlaces.length === 0 ? (
          <p className="py-1.5 text-center text-[11.5px] font-semibold text-[var(--studio-ink-muted)]">
            {distractors.length > 0
              ? `المس الشظايا بالترتيب هنا (احذر: ${nb(distractors.length)} فخّ لا يُختار)`
              : 'المس البطاقات بالترتيب الصحيح لتجميع السلسلة هنا'}
          </p>
        ) : (
          <div className="flex flex-wrap items-center gap-1.5">
            {cartesPlaces.map((it, i) => (
              <div key={it.id} className="inline-flex items-center gap-1">
                <button
                  type="button"
                  data-testid={`ordonner-placed-${i}`}
                  onClick={() => retirerDepuisZone(i)}
                  disabled={termine}
                  title="اضغط لإزالة البطاقة"
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border border-emerald-500/60 bg-emerald-500/14 px-2.5 py-1 text-right text-xs font-extrabold text-[var(--studio-ink)] transition active:scale-[0.97]"
                >
                  <span className="tnum flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-[10px] font-black text-white">{nb(i + 1)}</span>
                  <span><ScientificText text={it.texte} /></span>
                  {!termine && <span aria-hidden="true" className="text-[10px] font-black text-[var(--studio-ink-muted)]">×</span>}
                </button>
                {i < cartesPlaces.length - 1 && <span aria-hidden="true" className="text-xs font-black text-[var(--studio-emerald)]">←</span>}
              </div>
            ))}
          </div>
        )}
      </div>

      {!termine && (
        <div className={estChaine ? 'flex flex-wrap gap-2' : 'space-y-2'}>
          {cartes.map((carte) => {
            const { item, targetIdx } = carte;
            if (ordreValide.includes(item.id)) return null;
            const estFaux = fauxId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                data-testid={targetIdx === -1 ? `ordonner-distractor-${item.id}` : `ordonner-item-${targetIdx}`}
                data-next={targetIdx === ordreValide.length ? 'true' : 'false'}
                data-distractor={targetIdx === -1 ? 'true' : 'false'}
                onClick={() => toucherCarte(carte)}
                className={`min-h-[44px] rounded-xl border px-3 py-2 text-right text-xs font-bold leading-snug transition active:scale-[0.98] ${
                  estChaine ? 'inline-flex items-center' : 'flex w-full items-center gap-2'
                } ${
                  estFaux
                    ? 'border-rose-500/75 bg-rose-500/12 text-rose-700 dark:text-rose-200'
                    : 'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink)] hover:border-emerald-500/55'
                }`}
              >
                <ScientificText text={item.texte} />
              </button>
            );
          })}
        </div>
      )}

      {erreurAr && (
        <p role="alert" data-testid="geste-why-ar" className="rounded-xl border border-rose-500/35 bg-rose-500/10 px-3 py-2 text-xs font-bold leading-relaxed text-rose-700 dark:text-rose-200">
          ✕ <ScientificText text={erreurAr} />
        </p>
      )}

      {termine && (
        <button
          type="button"
          data-testid="btn-geste-next"
          onClick={() =>
            onTermine({
              essaisParElement: config.items.map((_, i) => essaisParPos[i] ?? 1),
            })
          }
          className="studio-cta-primary w-full text-sm"
        >
          <span>سلسلة سليمة · التالي</span><span aria-hidden="true">←</span>
        </button>
      )}
    </div>
  );
}
