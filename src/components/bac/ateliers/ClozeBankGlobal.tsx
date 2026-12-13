// ورشة D وF: بنك مشترك موحّد (4–6 فراغات × 12–15 كلمة علمية للنصّ العلمي، أو تسمية معالم مرقّمة 1←N).
import { useMemo, useState } from 'react';
import { nb } from '../../../utils/dates';
import { sonClic, sonFaux, sonJuste } from '../../../utils/son';
import { BdiLtr, ScientificText } from '../../BdiLtr';
import { melangerListe } from '../gestes/types';
import type { ClozeGlobalConfig, ErreurGestePayload, ResultatAtelier } from './types';

interface Props {
  config: ClozeGlobalConfig;
  onErreur: (payload: ErreurGestePayload) => void;
  onTermine: (res: ResultatAtelier) => void;
}

export default function ClozeBankGlobal({ config, onErreur, onTermine }: Props) {
  const banque = useMemo(
    () => melangerListe([...config.bonnes, ...config.distracteurs], config.id),
    [config.bonnes, config.distracteurs, config.id],
  );

  const [slotActif, setSlotActif] = useState(0);
  const [remplis, setRemplis] = useState<Record<number, string>>({});
  const [essaisParSlot, setEssaisParSlot] = useState<Record<number, number>>({});
  const [fauxMot, setFauxMot] = useState<string | null>(null);
  const [erreurAr, setErreurAr] = useState<string | null>(null);
  const [modeFlou, setModeFlou] = useState(false);
  const [revelesFlou, setRevelesFlou] = useState<Record<number, boolean>>({});

  const termine = Object.keys(remplis).length === config.bonnes.length;
  const utilises = useMemo(() => new Set(Object.values(remplis)), [remplis]);

  function choisirMot(mot: string) {
    if (termine) return;
    const essais = (essaisParSlot[slotActif] ?? 0) + 1;
    setEssaisParSlot((p) => ({ ...p, [slotActif]: essais }));

    if (mot === config.bonnes[slotActif]) {
      sonJuste();
      setFauxMot(null);
      setErreurAr(null);
      const next = { ...remplis, [slotActif]: mot };
      setRemplis(next);
      const nextVide = config.bonnes.findIndex((_, i) => !next[i]);
      if (nextVide !== -1) setSlotActif(nextVide);
      return;
    }

    sonFaux();
    setFauxMot(mot);
    const why =
      config.whyAr[mot] ??
      (config.bonnes.includes(mot)
        ? 'مصطلح علمي صحيح لكنّه يخصّ فراغًا آخر في النصّ أو المخطّط.'
        : 'مصطلح فخّ غير دقيق وفق التصحيح الرسمي للديوان.');
    setErreurAr(why);
    onErreur({
      cleSuffixe: `${config.id}:s${slotActif}`,
      competence: config.competence,
      titre: config.titre,
      detail: why,
      piege: mot,
    });
  }

  return (
    <div
      data-testid={`atelier-cloze-global-${config.id}`}
      data-atelier="clozeGlobal"
      data-cloze-mode={config.mode}
      className="space-y-3"
    >
      <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-[var(--studio-ink-muted)]">
        <span>{config.consigne}</span>
        <span className="tnum shrink-0 font-black text-[var(--studio-emerald)]">
          <BdiLtr>{`${nb(Object.keys(remplis).length)}/${nb(config.bonnes.length)}`}</BdiLtr>
        </span>
      </div>

      {config.mode === 'legende' && config.reperes ? (
        <div className="space-y-1.5 rounded-2xl border border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)]/50 p-3">
          {config.reperes.map((rep, i) => (
            <div key={i} className="flex items-center justify-between gap-2 text-xs font-bold text-[var(--studio-ink)]">
              <span className="min-w-0 flex-1 leading-snug">
                <span className="me-1.5 inline-flex h-5 min-w-[20px] items-center justify-center rounded-md bg-[var(--studio-emerald-soft)] px-1 text-[10.5px] font-black text-[var(--studio-emerald)]">
                  <BdiLtr>{rep.numero}</BdiLtr>
                </span>
                <ScientificText text={rep.description} />
              </span>
              <button
                type="button"
                data-testid={`cloze-slot-${i}`}
                onClick={() => {
                  if (termine) return;
                  sonClic();
                  if (remplis[i]) setRemplis((p) => { const c = { ...p }; delete c[i]; return c; });
                  setSlotActif(i);
                  setErreurAr(null);
                }}
                className={`min-h-[34px] shrink-0 rounded-lg border px-2 py-0.5 text-[11px] font-black transition ${
                  remplis[i]
                    ? 'border-emerald-500/65 bg-emerald-500/14 text-[var(--studio-ink)]'
                    : slotActif === i
                      ? 'border-emerald-600 bg-[var(--studio-surface)] text-[var(--studio-emerald)] ring-2 ring-emerald-500/25'
                      : 'border-dashed border-[var(--studio-border-strong)] bg-[var(--studio-surface)] text-[var(--studio-ink-muted)]'
                }`}
              >
                {remplis[i] ? <ScientificText text={remplis[i]} /> : '____'}
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)]/55 p-3 text-xs font-bold leading-loose text-[var(--studio-ink)]">
          {(config.segments ?? []).map((seg, i) => (
            <span key={i}>
              <ScientificText text={seg} />
              {i < config.bonnes.length && (
                <button
                  type="button"
                  data-testid={`cloze-slot-${i}`}
                  data-blurred={termine && modeFlou && !revelesFlou[i] ? 'true' : 'false'}
                  onClick={() => {
                    if (termine) {
                      if (modeFlou) {
                        sonClic();
                        setRevelesFlou((p) => ({ ...p, [i]: !p[i] }));
                      }
                      return;
                    }
                    sonClic();
                    if (remplis[i]) setRemplis((p) => { const c = { ...p }; delete c[i]; return c; });
                    setSlotActif(i);
                    setErreurAr(null);
                  }}
                  className={`mx-1 inline-flex items-center rounded-lg border px-2 py-0.5 text-[11px] font-black transition ${
                    remplis[i]
                      ? 'border-emerald-500/65 bg-emerald-500/14 text-[var(--studio-ink)]'
                      : slotActif === i
                        ? 'border-emerald-600 bg-[var(--studio-surface)] text-[var(--studio-emerald)] ring-2 ring-emerald-500/25'
                        : 'border-dashed border-[var(--studio-border-strong)] bg-[var(--studio-surface)] text-[var(--studio-ink-muted)]'
                  }`}
                >
                  {remplis[i] ? (
                    <span className={termine && modeFlou && !revelesFlou[i] ? 'select-none blur-[5px]' : ''}>
                      <ScientificText text={remplis[i]} />
                    </span>
                  ) : (
                    `(${nb(i + 1)}) ____`
                  )}
                </button>
              )}
            </span>
          ))}
        </div>
      )}

      {!termine && (
        <div data-testid="cloze-global-bank" className="flex flex-wrap gap-1.5">
          {banque.map((mot, idx) => {
            if (utilises.has(mot)) return null;
            const estFaux = fauxMot === mot;
            return (
              <button
                key={idx}
                type="button"
                data-testid={`cloze-opt-${idx}`}
                data-correct={mot === config.bonnes[slotActif] ? 'true' : 'false'}
                onClick={() => choisirMot(mot)}
                className={`min-h-[38px] rounded-xl border px-2.5 py-1.5 text-right text-[11.5px] font-bold leading-tight transition active:scale-[0.98] ${
                  estFaux
                    ? 'border-rose-500/75 bg-rose-500/12 text-rose-700 dark:text-rose-200'
                    : 'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink)] hover:border-emerald-500/55'
                }`}
              >
                <ScientificText text={mot} />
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
        <div className="space-y-2">
          {config.mode === 'texte' && (
            <button
              type="button"
              data-testid="cloze-memory-blur-btn"
              onClick={() => {
                sonClic();
                setModeFlou((v) => !v);
                setRevelesFlou({});
              }}
              className="studio-btn-quiet w-full min-h-[42px] justify-center px-3 text-xs font-extrabold"
            >
              {modeFlou ? 'أظهر الكلمات المفتاحية' : 'أخفِ الكلمات المفتاحية (اختبار الذاكرة)'}
            </button>
          )}
          <button
            type="button"
            data-testid="btn-geste-next"
            onClick={() =>
              onTermine({
                essaisParElement: config.bonnes.map((_, i) => essaisParSlot[i] ?? 1),
              })
            }
            className="studio-cta-primary w-full text-sm"
          >
            <span>مضبوط · التالي</span>
            <span aria-hidden="true">←</span>
          </button>
        </div>
      )}
    </div>
  );
}
