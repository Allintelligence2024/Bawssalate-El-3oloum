// حركة 3: إكمال ببنك مشترك متعدّد الفراغات (5–6 كلمات) أو تسمية معالم مرقّمة باللمس، <= 170 سطرًا.
import { useMemo, useState } from 'react';
import { nb } from '../../../utils/dates';
import { sonClic, sonFaux, sonJuste } from '../../../utils/son';
import { BdiLtr, ScientificText } from '../../BdiLtr';
import { melangerListe, type ErreurGestePayload, type GesteCompleterConfig } from './types';

interface Props {
  config: GesteCompleterConfig;
  onErreur: (payload: ErreurGestePayload) => void;
  onTermine: () => void;
}

export default function GesteCompleter({ config, onErreur, onTermine }: Props) {
  const banque = config.banque;
  const [slotActif, setSlotActif] = useState(0);
  const [remplis, setRemplis] = useState<Record<number, string>>({});
  const [idx, setIdx] = useState(0);
  const [reponses, setReponses] = useState<Record<string, string>>({});
  const [fauxOpts, setFauxOpts] = useState<Record<string, boolean>>({});
  const [erreurAr, setErreurAr] = useState<string | null>(null);

  const trou = config.trous[idx];
  const banqueMots = useMemo(
    () => (banque ? melangerListe([...banque.bonnes, ...banque.distracteurs], config.id) : []),
    [banque, config.id],
  );
  const optionsTrou = useMemo(
    () => (trou ? melangerListe(trou.options, `${config.id}:${trou.id}`) : []),
    [config.id, trou],
  );

  const termine = banque
    ? Object.keys(remplis).length === banque.bonnes.length
    : Object.keys(reponses).length === config.trous.length;

  function choisirMotBanque(mot: string) {
    if (!banque || termine) return;
    if (mot === banque.bonnes[slotActif]) {
      sonJuste();
      setErreurAr(null);
      setFauxOpts({});
      const next = { ...remplis, [slotActif]: mot };
      setRemplis(next);
      const nextVide = banque.bonnes.findIndex((_, i) => !next[i]);
      if (nextVide !== -1) setSlotActif(nextVide);
      return;
    }
    sonFaux();
    const why =
      banque.whyAr[mot] ??
      (banque.bonnes.includes(mot)
        ? 'هذا المصطلح صحيح علميًّا لكنّه يخصّ فراغًا آخر في الجملة.'
        : 'هذا المصطلح فخّ غير دقيق وفق التصحيح الرسمي.');
    setFauxOpts((p) => ({ ...p, [mot]: true }));
    setErreurAr(why);
    onErreur({ cleSuffixe: `${config.id}:b${slotActif}`, competence: config.competence, titre: config.titre, detail: why, piege: mot });
  }

  function choisirOptionTrou(opt: string) {
    if (!trou || termine) return;
    if (opt === trou.bonne) {
      sonJuste();
      setErreurAr(null);
      setFauxOpts({});
      setReponses((p) => ({ ...p, [trou.id]: opt }));
      if (idx + 1 < config.trous.length) setIdx((v) => v + 1);
      return;
    }
    sonFaux();
    const why = trou.whyAr[opt] ?? 'هذا الخيار غير دقيق علميًّا وفق التصحيح الرسمي.';
    setFauxOpts((p) => ({ ...p, [opt]: true }));
    setErreurAr(why);
    onErreur({ cleSuffixe: `${config.id}:${trou.id}`, competence: config.competence, titre: config.titre, detail: why, piege: opt });
  }

  const total = banque ? banque.bonnes.length : config.trous.length;
  const compteur = banque ? Object.keys(remplis).length : Math.min(idx + 1, total);

  return (
    <div data-testid={`geste-completer-${config.id}`} data-geste="completer" data-mode={banque ? 'banque' : 'trous'} className="space-y-3">
      <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-[var(--studio-ink-muted)]">
        <span>{config.consigne}</span>
        <span className="tnum shrink-0 font-black text-[var(--studio-emerald)]">
          <BdiLtr>{`${nb(compteur)}/${nb(total)}`}</BdiLtr>
        </span>
      </div>

      {banque ? (
        <>
          <div className="rounded-2xl border border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)]/55 p-3.5 text-sm font-bold leading-loose text-[var(--studio-ink)]">
            {banque.segments.map((seg, i) => (
              <span key={i}>
                <ScientificText text={seg} />
                {i < banque.bonnes.length && (
                  <button
                    type="button"
                    data-testid={`completer-slot-${i}`}
                    onClick={() => {
                      if (termine) return;
                      sonClic();
                      if (remplis[i]) setRemplis((p) => { const c = { ...p }; delete c[i]; return c; });
                      setSlotActif(i);
                      setErreurAr(null);
                    }}
                    className={`mx-1 inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-xs font-black transition ${remplis[i] ? 'border-emerald-500/65 bg-emerald-500/14 text-[var(--studio-ink)]' : slotActif === i ? 'border-emerald-600 bg-[var(--studio-surface)] text-[var(--studio-emerald)] ring-2 ring-emerald-500/25' : 'border-dashed border-[var(--studio-border-strong)] bg-[var(--studio-surface)] text-[var(--studio-ink-muted)]'}`}
                  >
                    {remplis[i] ? <ScientificText text={remplis[i]} /> : <><span>____</span><span>(<BdiLtr>0.25</BdiLtr> ن)</span></>}
                  </button>
                )}
              </span>
            ))}
          </div>
          {!termine && (
            <div data-testid="completer-shared-bank" className="flex flex-wrap gap-2">
              {banqueMots.map((mot, mIdx) => {
                if (Object.values(remplis).includes(mot)) return null;
                const estFaux = Boolean(fauxOpts[mot]);
                return (
                  <button key={mIdx} type="button" data-testid={`completer-opt-${mIdx}`} data-correct={mot === banque.bonnes[slotActif] ? 'true' : 'false'} onClick={() => choisirMotBanque(mot)} className={`min-h-[44px] rounded-xl border px-3 py-2 text-right text-xs font-bold leading-snug transition active:scale-[0.98] ${estFaux ? 'border-rose-500/70 bg-rose-500/10 text-rose-700 dark:text-rose-200' : 'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink)] hover:border-emerald-500/55'}`}>
                    <ScientificText text={mot} />
                  </button>
                );
              })}
            </div>
          )}
        </>
      ) : !termine && trou ? (
        <>
          <div className="rounded-2xl border border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)]/55 p-3.5 text-sm font-bold leading-relaxed text-[var(--studio-ink)]">
            {trou.etiquette && (
              <span className="mb-1.5 inline-flex items-center gap-1 rounded-lg bg-[var(--studio-emerald-soft)] px-2 py-0.5 text-[11px] font-black text-[var(--studio-emerald)]">
                <ScientificText text={trou.etiquette} />{trou.poids025 && <><span>·</span><BdiLtr>0.25</BdiLtr><span>ن</span></>}
              </span>
            )}
            <p>
              {trou.avant && <ScientificText text={`${trou.avant} `} />}
              <span className="mx-1 inline-flex items-center gap-1 rounded-lg border border-dashed border-emerald-500/70 bg-[var(--studio-surface)] px-2.5 py-0.5 text-xs font-black text-[var(--studio-emerald)]">
                <span>____</span>{trou.poids025 && <span>(<BdiLtr>0.25</BdiLtr> ن)</span>}
              </span>
              {trou.apres && <ScientificText text={` ${trou.apres}`} />}
            </p>
          </div>
          <div className="space-y-2">
            {optionsTrou.map((opt, optIdx) => {
              const estFaux = Boolean(fauxOpts[opt]);
              return (
                <button key={optIdx} type="button" data-testid={`completer-opt-${optIdx}`} data-correct={opt === trou.bonne ? 'true' : 'false'} disabled={estFaux} onClick={() => choisirOptionTrou(opt)} className={`flex min-h-[46px] w-full items-center justify-between gap-2 rounded-xl border px-3.5 py-2 text-right text-xs font-bold transition active:scale-[0.99] ${estFaux ? 'border-rose-500/60 bg-rose-500/10 text-[var(--studio-ink-muted)] opacity-65' : 'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink)] hover:border-emerald-500/55'}`}>
                  <span><ScientificText text={opt} /></span>{estFaux && <span className="shrink-0 font-black text-rose-500">✕</span>}
                </button>
              );
            })}
          </div>
        </>
      ) : null}

      {erreurAr && (
        <p role="alert" data-testid="geste-why-ar" className="rounded-xl border border-rose-500/35 bg-rose-500/10 px-3 py-2 text-xs font-bold leading-relaxed text-rose-700 dark:text-rose-200">✕ <ScientificText text={erreurAr} /></p>
      )}
      {termine && (
        <button type="button" data-testid="btn-geste-next" onClick={onTermine} className="studio-cta-primary w-full text-sm"><span>مضبوط · التالي</span><span aria-hidden="true">←</span></button>
      )}
    </div>
  );
}
