// ورشة C: مصفوفة سبب × نتيجة (4×4 = 16 تركيبة) لأسئلة التبرير والتعليل والتفسير القصير (<= 1.25 ن).
import { useMemo, useState } from 'react';
import { sonClic, sonFaux, sonJuste } from '../../../utils/son';
import { ScientificText } from '../../BdiLtr';
import { melangerListe } from '../gestes/types';
import type { CauseEffectConfig, ErreurGestePayload, ResultatAtelier } from './types';

interface Props {
  config: CauseEffectConfig;
  onErreur: (payload: ErreurGestePayload) => void;
  onTermine: (res: ResultatAtelier) => void;
}

export default function CauseEffectMatrix({ config, onErreur, onTermine }: Props) {
  const causesMel = useMemo(() => melangerListe(config.causes, `${config.id}:c`), [config.causes, config.id]);
  const effetsMel = useMemo(() => melangerListe(config.effets, `${config.id}:e`), [config.effets, config.id]);

  const [causeId, setCauseId] = useState<string | null>(null);
  const [effetId, setEffetId] = useState<string | null>(null);
  const [essais, setEssais] = useState(0);
  const [erreurAr, setErreurAr] = useState<string | null>(null);
  const [reussi, setReussi] = useState(false);

  function valider() {
    if (!causeId || !effetId || reussi) return;
    const nextEssais = essais + 1;
    setEssais(nextEssais);

    const causeOk = causeId === config.bonneCauseId;
    const effetOk = effetId === config.bonEffetId;

    if (causeOk && effetOk) {
      sonJuste();
      setErreurAr(null);
      setReussi(true);
      return;
    }

    sonFaux();
    const cObj = config.causes.find((c) => c.id === causeId);
    const eObj = config.effets.find((e) => e.id === effetId);
    const why = !causeOk
      ? (cObj?.whyAr ?? 'السبب الجزيئي المختار غير مطابق لمعطيات الوثيقة.')
      : (eObj?.whyAr ?? config.whyComboAr ?? 'النتيجة الخلوية المختارة لا تنجرّ عن هذا السبب.');
    setErreurAr(why);
    onErreur({
      cleSuffixe: `${config.id}:${causeId}:${effetId}`,
      competence: config.competence,
      titre: config.titre,
      detail: why,
      piege: !causeOk ? cObj?.texte : eObj?.texte,
    });
  }

  return (
    <div data-testid={`atelier-cause-effect-${config.id}`} data-atelier="causeEffect" className="space-y-3">
      <p className="text-[11px] font-bold text-[var(--studio-ink-muted)]">{config.consigne}</p>

      <div className="space-y-1.5">
        <p className="text-[11px] font-black text-[var(--studio-emerald)]">1. اختر السبب الجزيئي / الخلوي (4 خيارات):</p>
        <div data-testid="matrix-causes" className="grid grid-cols-2 gap-1.5">
          {causesMel.map((c) => {
            const actif = causeId === c.id;
            const estBon = c.id === config.bonneCauseId;
            return (
              <button
                key={c.id}
                type="button"
                disabled={reussi}
                data-testid={`matrix-cause-${c.id}`}
                data-correct={estBon ? 'true' : 'false'}
                onClick={() => {
                  sonClic();
                  setCauseId(c.id);
                  setErreurAr(null);
                }}
                className={`min-h-[44px] rounded-xl border px-2.5 py-2 text-right text-[11.5px] font-bold leading-snug transition active:scale-[0.98] ${
                  reussi && estBon
                    ? 'border-emerald-500/75 bg-emerald-500/14 text-[var(--studio-ink)]'
                    : actif
                      ? 'border-emerald-600 bg-[var(--studio-emerald-soft)] text-[var(--studio-ink)] ring-2 ring-emerald-500/25'
                      : 'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink)] hover:border-emerald-500/50'
                }`}
              >
                <ScientificText text={c.texte} />
              </button>
            );
          })}
        </div>
      </div>

      <p aria-hidden="true" className="text-center text-xs font-black text-[var(--studio-emerald)]">
        ↓ يؤدّي إلى ↓
      </p>

      <div className="space-y-1.5">
        <p className="text-[11px] font-black text-[var(--studio-emerald)]">2. اختر النتيجة الدقيقة (4 خيارات):</p>
        <div data-testid="matrix-effets" className="grid grid-cols-2 gap-1.5">
          {effetsMel.map((e) => {
            const actif = effetId === e.id;
            const estBon = e.id === config.bonEffetId;
            return (
              <button
                key={e.id}
                type="button"
                disabled={reussi}
                data-testid={`matrix-effet-${e.id}`}
                data-correct={estBon ? 'true' : 'false'}
                onClick={() => {
                  sonClic();
                  setEffetId(e.id);
                  setErreurAr(null);
                }}
                className={`min-h-[44px] rounded-xl border px-2.5 py-2 text-right text-[11.5px] font-bold leading-snug transition active:scale-[0.98] ${
                  reussi && estBon
                    ? 'border-emerald-500/75 bg-emerald-500/14 text-[var(--studio-ink)]'
                    : actif
                      ? 'border-emerald-600 bg-[var(--studio-emerald-soft)] text-[var(--studio-ink)] ring-2 ring-emerald-500/25'
                      : 'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink)] hover:border-emerald-500/50'
                }`}
              >
                <ScientificText text={e.texte} />
              </button>
            );
          })}
        </div>
      </div>

      {erreurAr && (
        <p role="alert" data-testid="geste-why-ar" className="rounded-xl border border-rose-500/35 bg-rose-500/10 px-3 py-2 text-xs font-bold leading-relaxed text-rose-700 dark:text-rose-200">
          ✕ <ScientificText text={erreurAr} />
        </p>
      )}

      {!reussi ? (
        <button
          type="button"
          data-testid="btn-matrix-validate"
          disabled={!causeId || !effetId}
          onClick={valider}
          className="studio-cta-primary w-full text-sm disabled:opacity-45"
        >
          <span>تحقّق من الربط السببي</span>
          <span aria-hidden="true">←</span>
        </button>
      ) : (
        <button
          type="button"
          data-testid="btn-geste-next"
          onClick={() => onTermine({ essaisParElement: [essais] })}
          className="studio-cta-primary w-full text-sm"
        >
          <span>تبرير دقيق · التالي</span>
          <span aria-hidden="true">←</span>
        </button>
      )}
    </div>
  );
}
