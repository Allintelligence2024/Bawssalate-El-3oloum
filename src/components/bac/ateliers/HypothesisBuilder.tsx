// ورشة B: باني الفرضية العلميّة بوضعين: (1) باني الكلمات (16–20 كلمة مع فخاخ) · (2) تحدّي 5 فرضيات متقاربة.
import { useMemo, useState } from 'react';
import { nb } from '../../../utils/dates';
import { sonClic, sonFaux, sonJuste } from '../../../utils/son';
import { BdiLtr, ScientificText } from '../../BdiLtr';
import { melangerListe } from '../gestes/types';
import type { ErreurGestePayload, HypothesisConfig, ResultatAtelier } from './types';

interface Props {
  config: HypothesisConfig;
  onErreur: (payload: ErreurGestePayload) => void;
  onTermine: (res: ResultatAtelier) => void;
}

interface MotPool {
  id: string;
  mot: string;
  piege: boolean;
}

export default function HypothesisBuilder({ config, onErreur, onTermine }: Props) {
  const [mode, setMode] = useState<'builder' | 'defi5'>('builder');
  const [places, setPlaces] = useState<MotPool[]>([]);
  const [essaisBuilder, setEssaisBuilder] = useState(0);
  const [essaisDefi5, setEssaisDefi5] = useState(0);
  const [fauxId, setFauxId] = useState<string | null>(null);
  const [erreurAr, setErreurAr] = useState<string | null>(null);
  const [reussi, setReussi] = useState(false);

  const poolMots = useMemo<MotPool[]>(() => {
    const justes = config.motsJustes.map((mot, i) => ({ id: `ok-${i}`, mot, piege: false }));
    const pieges = config.motsPieges.map((mot, i) => ({ id: `trap-${i}`, mot, piege: true }));
    return melangerListe([...justes, ...pieges], `${config.id}:words`);
  }, [config.id, config.motsJustes, config.motsPieges]);

  const defi5Melange = useMemo(
    () => melangerListe(config.defi5, `${config.id}:defi5`),
    [config.id, config.defi5],
  );

  const idsPlaces = useMemo(() => new Set(places.map((p) => p.id)), [places]);

  function toucherMot(item: MotPool) {
    if (reussi) return;
    if (item.piege) {
      sonFaux();
      setEssaisBuilder((v) => v + 1);
      setFauxId(item.id);
      const why =
        config.whyPieges[item.mot] ??
        'كلمة فخّ غير دقيقة علميًّا (مبهمة أو عكسية) لا تدخل في فرضية قابلة للاختبار.';
      setErreurAr(why);
      onErreur({
        cleSuffixe: `${config.id}:word:${item.id}`,
        competence: config.competence,
        titre: config.titre,
        detail: why,
        piege: item.mot,
      });
      return;
    }

    const prochainAttendu = config.motsJustes[places.length];
    if (item.mot === prochainAttendu) {
      sonJuste();
      setFauxId(null);
      setErreurAr(null);
      const next = [...places, item];
      setPlaces(next);
      if (next.length === config.motsJustes.length) {
        setReussi(true);
      }
      return;
    }

    sonFaux();
    setEssaisBuilder((v) => v + 1);
    setFauxId(item.id);
    const why = 'كلمة صحيحة لكن ترتيبها في صياغة الفرضية يأتي لاحقًا — ابدأ بالفاعل أو الآلية أوّلًا.';
    setErreurAr(why);
    onErreur({
      cleSuffixe: `${config.id}:order:${places.length}`,
      competence: config.competence,
      titre: config.titre,
      detail: why,
      piege: item.mot,
    });
  }

  function retirerMot(idx: number) {
    if (reussi) return;
    sonClic();
    setPlaces((prev) => prev.slice(0, idx));
    setErreurAr(null);
  }

  function choisirDefi5(optId: string) {
    if (reussi) return;
    const item = defi5Melange.find((x) => x.id === optId);
    if (!item) return;
    const essais = essaisDefi5 + 1;
    setEssaisDefi5(essais);
    if (item.valide) {
      sonJuste();
      setFauxId(null);
      setErreurAr(null);
      setReussi(true);
      return;
    }
    sonFaux();
    setFauxId(optId);
    setErreurAr(item.whyAr);
    onErreur({
      cleSuffixe: `${config.id}:defi5:${optId}`,
      competence: config.competence,
      titre: config.titre,
      detail: item.whyAr,
      piege: item.texte,
    });
  }

  const totalEssais = mode === 'builder' ? 1 + essaisBuilder : Math.max(1, essaisDefi5);

  return (
    <div data-testid={`atelier-hypothesis-${config.id}`} data-atelier="hypothesis" data-hyp-mode={mode} className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] font-bold text-[var(--studio-ink-muted)]">{config.consigne}</span>
        {!reussi && (
          <button
            type="button"
            data-testid="btn-hyp-switch-mode"
            onClick={() => {
              sonClic();
              setMode((m) => (m === 'builder' ? 'defi5' : 'builder'));
              setErreurAr(null);
              setFauxId(null);
            }}
            className="min-h-[32px] rounded-xl border border-[#f59e0b] bg-[#fef3c7] px-2.5 py-1 text-[11px] font-black text-[#92400e] transition active:scale-[0.98] dark:border-amber-500/60 dark:bg-amber-950/60 dark:text-amber-200"
          >
            {mode === 'builder' ? 'تحدّي 5 فرضيات ⇄' : 'العودة لباني الكلمات ⇄'}
          </button>
        )}
      </div>

      {mode === 'builder' ? (
        <>
          <div
            data-testid="hyp-assembly-zone"
            className="min-h-[60px] rounded-2xl border border-dashed border-emerald-500/50 bg-[var(--studio-surface-muted)]/55 p-2.5"
          >
            <div className="mb-1 flex items-center justify-between text-[10.5px] font-black text-[var(--studio-ink-muted)]">
              <span>صياغة الفرضية (المس كلمة لحذفها):</span>
              <span className="tnum text-[var(--studio-emerald)]">
                <BdiLtr>{`${nb(places.length)}/${nb(config.motsJustes.length)}`}</BdiLtr>
              </span>
            </div>
            {places.length === 0 ? (
              <p className="text-xs font-semibold text-[var(--studio-ink-muted)]">
                اختر الكلمات بالترتيب وتجنّب الكلمات الفخّ…
              </p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {places.map((p, i) => (
                  <button
                    key={p.id}
                    type="button"
                    data-testid={`hyp-placed-${i}`}
                    disabled={reussi}
                    onClick={() => retirerMot(i)}
                    className="inline-flex items-center gap-1 rounded-xl border border-emerald-500/55 bg-emerald-500/14 px-2 py-1 text-xs font-extrabold text-[var(--studio-ink)]"
                  >
                    <ScientificText text={p.mot} />
                    {!reussi && <span aria-hidden="true" className="text-[10px] text-[var(--studio-ink-muted)]">×</span>}
                  </button>
                ))}
              </div>
            )}
          </div>

          {!reussi && (
            <div data-testid="hyp-word-bank" className="flex flex-wrap gap-1.5">
              {poolMots.map((item) => {
                if (idsPlaces.has(item.id)) return null;
                const estFaux = fauxId === item.id;
                const estProchain = !item.piege && item.mot === config.motsJustes[places.length];
                return (
                  <button
                    key={item.id}
                    type="button"
                    data-testid={`hyp-word-${item.id}`}
                    data-next={estProchain ? 'true' : 'false'}
                    data-distractor={item.piege ? 'true' : 'false'}
                    onClick={() => toucherMot(item)}
                    className={`min-h-[38px] rounded-xl border px-2.5 py-1.5 text-xs font-bold leading-tight transition active:scale-[0.98] ${
                      estFaux
                        ? 'border-rose-500/75 bg-rose-500/12 text-rose-700 dark:text-rose-200'
                        : 'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink)] hover:border-emerald-500/55'
                    }`}
                  >
                    <ScientificText text={item.mot} />
                  </button>
                );
              })}
            </div>
          )}
        </>
      ) : (
        <div data-testid="hyp-defi5-list" className="space-y-2">
          {defi5Melange.map((opt, i) => {
            const estFaux = fauxId === opt.id;
            const estBonneActive = reussi && opt.valide;
            return (
              <button
                key={opt.id}
                type="button"
                data-testid={`hyp-defi5-${i}`}
                data-valid={opt.valide ? 'true' : 'false'}
                onClick={() => choisirDefi5(opt.id)}
                className={`flex min-h-[44px] w-full items-center justify-between gap-2 rounded-xl border px-3 py-2 text-right text-xs font-bold leading-snug transition active:scale-[0.99] ${
                  estBonneActive
                    ? 'border-emerald-500/70 bg-emerald-500/14 text-[var(--studio-ink)]'
                    : estFaux
                      ? 'border-rose-500/70 bg-rose-500/10 text-rose-700 dark:text-rose-200'
                      : 'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink)] hover:border-emerald-500/55'
                }`}
              >
                <span><ScientificText text={opt.texte} /></span>
                {estBonneActive && <span className="shrink-0 font-black text-emerald-600">✓</span>}
                {estFaux && <span className="shrink-0 font-black text-rose-500">✕</span>}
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

      {reussi && (
        <button
          type="button"
          data-testid="btn-geste-next"
          onClick={() => onTermine({ essaisParElement: [totalEssais] })}
          className="studio-cta-primary w-full text-sm"
        >
          <span>فرضية وجيهة · التالي</span>
          <span aria-hidden="true">←</span>
        </button>
      )}
    </div>
  );
}
