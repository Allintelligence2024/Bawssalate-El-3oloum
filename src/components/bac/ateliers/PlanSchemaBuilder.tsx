// ورشة A: باني المخطّط الوظيفي / التحصيلي المقارن متعدّد الفروع (أسهم ↓ أو مفاتيح أسهم قابلة للنقر → / + / ✕ + بنك قصير 1–3 كلمات وفخاخ).
import { useMemo, useState } from 'react';
import { nb } from '../../../utils/dates';
import { sonClic, sonFaux, sonJuste } from '../../../utils/son';
import { BdiLtr, ScientificText } from '../../BdiLtr';
import { melangerListe } from '../gestes/types';
import type {
  ErreurGestePayload,
  PlanSchemaConfig,
  PlanSchemaNoeud,
  ResultatAtelier,
  TypeFlechePlan,
} from './types';

interface Props {
  config: PlanSchemaConfig;
  onErreur: (payload: ErreurGestePayload) => void;
  onTermine: (res: ResultatAtelier) => void;
}

type EtatFlechePlan = '؟' | TypeFlechePlan;
const CYCLE_FLECHES: readonly TypeFlechePlan[] = ['→', '+', '✕'];

function flecheSuivante(actuelle: EtatFlechePlan): TypeFlechePlan {
  if (actuelle === '؟') return '→';
  const idx = CYCLE_FLECHES.indexOf(actuelle);
  return CYCLE_FLECHES[(idx + 1) % CYCLE_FLECHES.length];
}

function libelleFleche(f: EtatFlechePlan): string {
  if (f === '→') return '→ انتقال';
  if (f === '+') return '+ تنشيط';
  if (f === '✕') return '✕ تثبيط';
  return '؟ سهم';
}

const TON_STYLE: Record<'emerald' | 'rose' | 'amber' | 'sky', string> = {
  emerald: 'border-[var(--studio-success-border)] bg-[var(--studio-success-bg)] text-[var(--studio-success-ink)]',
  rose: 'border-[var(--studio-danger-border)] bg-[var(--studio-danger-bg)] text-[var(--studio-danger-ink)]',
  amber: 'border-[var(--studio-amber-border)] bg-[var(--studio-amber-bg)] text-[var(--studio-amber-ink)]',
  sky: 'border-sky-500/45 bg-sky-500/10 text-[var(--studio-ink)]',
};

export default function PlanSchemaBuilder({ config, onErreur, onTermine }: Props) {
  const slotsVides = useMemo(
    () =>
      config.branches.flatMap((b) =>
        b.noeuds
          .filter((n): n is PlanSchemaNoeud & { bonne: string } => typeof n.bonne === 'string' && n.bonne.length > 0)
          .map((n) => ({ id: n.id, bonne: n.bonne, brancheTitre: b.titre })),
      ),
    [config.branches],
  );

  const noeudsFleches = useMemo(
    () =>
      config.branches.flatMap((b) =>
        b.noeuds.filter((n): n is PlanSchemaNoeud & { flecheAttendue: TypeFlechePlan } => Boolean(n.flecheAttendue)),
      ),
    [config.branches],
  );

  const aDesFleches = noeudsFleches.length > 0;

  const banque = useMemo(() => {
    const uniques = Array.from(new Set([...slotsVides.map((s) => s.bonne), ...config.distracteurs]));
    return melangerListe(uniques, config.id);
  }, [slotsVides, config.distracteurs, config.id]);

  const [slotActifId, setSlotActifId] = useState<string>(slotsVides[0]?.id ?? '');
  const [remplis, setRemplis] = useState<Record<string, string>>({});
  const [essaisParSlot, setEssaisParSlot] = useState<Record<string, number>>({});
  const [fleches, setFleches] = useState<Record<string, EtatFlechePlan>>(() => {
    const init: Record<string, EtatFlechePlan> = {};
    for (const n of noeudsFleches) init[n.id] = '؟';
    return init;
  });
  const [essaisFleches, setEssaisFleches] = useState(0);
  const [flechesValidees, setFlechesValidees] = useState(!aDesFleches);
  const [fauxMot, setFauxMot] = useState<string | null>(null);
  const [erreurAr, setErreurAr] = useState<string | null>(null);

  const tousSlotsRemplis = slotsVides.length > 0 && slotsVides.every((s) => Boolean(remplis[s.id]));
  const toutesFlechesChoisies = noeudsFleches.every((n) => fleches[n.id] && fleches[n.id] !== '؟');
  const termine = tousSlotsRemplis && flechesValidees;
  const slotActif = slotsVides.find((s) => s.id === slotActifId) ?? slotsVides.find((s) => !remplis[s.id]);
  const utilises = useMemo(() => new Set(Object.values(remplis)), [remplis]);

  function choisirEtiquette(mot: string) {
    if (!slotActif || tousSlotsRemplis) return;
    const essaisActuels = (essaisParSlot[slotActif.id] ?? 0) + 1;
    setEssaisParSlot((p) => ({ ...p, [slotActif.id]: essaisActuels }));

    if (mot === slotActif.bonne) {
      sonJuste();
      setFauxMot(null);
      setErreurAr(null);
      const next = { ...remplis, [slotActif.id]: mot };
      setRemplis(next);
      const suivant = slotsVides.find((s) => !next[s.id]);
      if (suivant) setSlotActifId(suivant.id);
      return;
    }

    sonFaux();
    setFauxMot(mot);
    const estDistracteur = config.distracteurs.includes(mot);
    const why =
      config.whyAr[mot] ??
      (estDistracteur
        ? 'هذا المصطلح فخّ لا ينتمي إلى المخطّط الوظيفي الرسمي.'
        : 'هذا المصطلح صحيح في فرع أو خانة أخرى من المخطّط.');
    setErreurAr(why);
    onErreur({
      cleSuffixe: `${config.id}:${slotActif.id}`,
      competence: config.competence,
      titre: config.titre,
      detail: why,
      piege: mot,
    });
  }

  function validerFleches() {
    if (!aDesFleches || !toutesFlechesChoisies || flechesValidees) return;
    const essais = essaisFleches + 1;
    setEssaisFleches(essais);
    const exact = noeudsFleches.every((n) => fleches[n.id] === n.flecheAttendue);
    if (exact) {
      sonJuste();
      setErreurAr(null);
      setFlechesValidees(true);
      return;
    }
    sonFaux();
    const why = 'راجع مفاتيح الأسهم بدقّة: (→) للانتقال الطبيعي، (+) للتنشيط، و(✕) للتثبيط/قطع المسار.';
    setErreurAr(why);
    onErreur({
      cleSuffixe: `${config.id}:arrows`,
      competence: config.competence,
      titre: config.titre,
      detail: why,
    });
  }

  return (
    <div data-testid={`atelier-plan-schema-${config.id}`} data-atelier="planSchema" className="space-y-3">
      <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-[var(--studio-ink-muted)]">
        <span>{config.consigne}</span>
        <span className="tnum shrink-0 font-black text-[var(--studio-emerald)]">
          <BdiLtr>{`${nb(Object.keys(remplis).length)}/${nb(slotsVides.length)}`}</BdiLtr>
        </span>
      </div>

      {config.entete && (
        <div className="rounded-xl border border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)]/70 px-3 py-1.5 text-center text-xs font-black text-[var(--studio-ink)]">
          <ScientificText text={config.entete} />
        </div>
      )}

      <div
        data-testid="plan-schema-branches"
        className={`grid gap-2 ${config.branches.length >= 2 ? 'grid-cols-2' : 'grid-cols-1'}`}
      >
        {config.branches.map((br) => {
          const idxCoupe = br.noeuds.findIndex((n) => n.coupeAval);
          const estCoupeActive =
            flechesValidees && idxCoupe >= 0 && fleches[br.noeuds[idxCoupe].id] === '✕';

          return (
            <div
              key={br.id}
              data-testid={`plan-branch-${br.id}`}
              className="flex flex-col rounded-2xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/35 p-2"
            >
              <div className={`mb-2 rounded-lg border px-2 py-1 text-center text-[11px] font-black leading-tight ${TON_STYLE[br.ton]}`}>
                <ScientificText text={br.titre} />
              </div>

              <div className="flex flex-col items-center gap-1">
                {br.noeuds.map((n, idx) => {
                  const enAvalCoupe = estCoupeActive && idx >= idxCoupe;
                  const valFleche = fleches[n.id] ?? '؟';

                  return (
                    <div key={n.id} className="flex w-full flex-col items-center">
                      {idx > 0 && n.flecheAttendue ? (
                        <button
                          type="button"
                          disabled={flechesValidees}
                          data-testid={`plan-arrow-${n.id}`}
                          data-arrow={valFleche}
                          aria-label={n.flecheLabel ?? 'اختر مفتاح السهم'}
                          onClick={() => {
                            sonClic();
                            setErreurAr(null);
                            setFleches((prev) => ({
                              ...prev,
                              [n.id]: flecheSuivante(prev[n.id] ?? '؟'),
                            }));
                          }}
                          className={`my-1 min-h-[28px] rounded-full border px-2 py-0.5 text-[10.5px] font-black transition active:scale-[0.96] ${
                            flechesValidees && valFleche === '✕'
                              ? 'border-[var(--studio-danger-border)] bg-[var(--studio-danger-bg)] text-[var(--studio-danger-ink)]'
                              : flechesValidees
                                ? 'border-[var(--studio-success-border)] bg-[var(--studio-success-bg)] text-[var(--studio-success-ink)]'
                                : valFleche !== '؟'
                                  ? 'border-[var(--studio-amber)] bg-[var(--studio-amber-bg)] text-[var(--studio-amber-ink)]'
                                  : 'border-dashed border-[var(--studio-border-strong)] bg-[var(--studio-surface)] text-[var(--studio-ink-muted)]'
                          }`}
                        >
                          {libelleFleche(valFleche)}
                        </button>
                      ) : idx > 0 ? (
                        <span
                          aria-hidden="true"
                          className={`my-0.5 text-xs font-black ${
                            enAvalCoupe ? 'text-[var(--studio-danger-ink)]' : 'text-[var(--studio-ink-muted)]'
                          }`}
                        >
                          ↓
                        </span>
                      ) : null}

                      {n.bonne ? (
                        <button
                          type="button"
                          data-testid={`plan-slot-${n.id}`}
                          data-filled={remplis[n.id] ? 'true' : 'false'}
                          data-blocked-downstream={enAvalCoupe ? 'true' : 'false'}
                          onClick={() => {
                            if (tousSlotsRemplis) return;
                            sonClic();
                            setSlotActifId(n.id);
                            setErreurAr(null);
                          }}
                          className={`min-h-[38px] w-full rounded-xl border px-2 py-1.5 text-center text-[11.5px] font-black leading-snug transition ${
                            enAvalCoupe
                              ? 'border-dashed border-[var(--studio-danger-border)] bg-[var(--studio-danger-bg)] text-[var(--studio-danger-ink)]'
                              : remplis[n.id]
                                ? 'border-emerald-500/60 bg-emerald-500/14 text-[var(--studio-ink)]'
                                : slotActif?.id === n.id
                                  ? 'border-emerald-600 bg-[var(--studio-surface)] text-[var(--studio-emerald)] ring-2 ring-emerald-500/25'
                                  : 'border-dashed border-[var(--studio-border-strong)] bg-[var(--studio-surface)] text-[var(--studio-ink-muted)]'
                          }`}
                        >
                          {remplis[n.id] ? <ScientificText text={remplis[n.id]} /> : '؟ اختر البطاقة'}
                        </button>
                      ) : (
                        <div
                          data-blocked-downstream={enAvalCoupe ? 'true' : 'false'}
                          className={`w-full rounded-xl border px-2 py-1.5 text-center text-[11px] font-bold leading-snug ${
                            enAvalCoupe
                              ? 'border-dashed border-[var(--studio-danger-border)] bg-[var(--studio-danger-bg)] text-[var(--studio-danger-ink)]'
                              : 'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink)]'
                          }`}
                        >
                          <ScientificText text={n.fixe ?? ''} />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {!tousSlotsRemplis && (
        <div data-testid="plan-schema-bank" className="flex flex-wrap gap-1.5">
          {banque.map((mot, idx) => {
            if (utilises.has(mot)) return null;
            const estFaux = fauxMot === mot;
            const estDistracteur = config.distracteurs.includes(mot);
            return (
              <button
                key={idx}
                type="button"
                data-testid={`plan-opt-${idx}`}
                data-correct={slotActif?.bonne === mot ? 'true' : 'false'}
                data-distractor={estDistracteur ? 'true' : 'false'}
                onClick={() => choisirEtiquette(mot)}
                className={`min-h-[40px] rounded-xl border px-2.5 py-1.5 text-xs font-extrabold leading-tight transition active:scale-[0.98] ${
                  estFaux
                    ? 'border-[var(--studio-danger-border)] bg-[var(--studio-danger-bg)] text-[var(--studio-danger-ink)]'
                    : 'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink)] hover:border-emerald-500/55'
                }`}
              >
                <ScientificText text={mot} />
              </button>
            );
          })}
        </div>
      )}

      {tousSlotsRemplis && aDesFleches && !flechesValidees && (
        <button
          type="button"
          data-testid="plan-validate-arrows-btn"
          disabled={!toutesFlechesChoisies}
          onClick={validerFleches}
          className="studio-cta-primary w-full text-sm disabled:cursor-not-allowed disabled:opacity-45"
        >
          <span>تحقّق من مفاتيح الأسهم (→ / + / ✕)</span>
        </button>
      )}

      {erreurAr && (
        <p
          role="alert"
          data-testid="geste-why-ar"
          className="rounded-xl border border-[var(--studio-danger-border)] bg-[var(--studio-danger-bg)] px-3 py-2 text-xs font-bold leading-relaxed text-[var(--studio-danger-ink)]"
        >
          ✕ <ScientificText text={erreurAr} />
        </p>
      )}

      {termine && (
        <button
          type="button"
          data-testid="btn-geste-next"
          onClick={() =>
            onTermine({
              essaisParElement: [
                ...slotsVides.map((s) => essaisParSlot[s.id] ?? 1),
                ...(aDesFleches ? [Math.max(1, essaisFleches)] : []),
              ],
            })
          }
          className="studio-cta-primary w-full text-sm"
        >
          <span>أنجزت المخطّط · التالي</span>
          <span aria-hidden="true">←</span>
        </button>
      )}
    </div>
  );
}
