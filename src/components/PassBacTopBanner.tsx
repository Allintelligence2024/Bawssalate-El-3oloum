// شريط علوي رفيع لـ Pass Bac (سطر واحد ~48px) يظهر فقط في الصفحات الجذرية الأربع
// عندما لا يغطّي التفعيل الحالي الشعبة المختارة، ويختفي فور فتح أي صفحة فرعية أو تفعيل الباقة المناسبة.

import { Sparkles } from 'lucide-react';
import {
  LIBELLE_EXPIRATION_PASS_BAC_AR,
  aPassPourFiliere,
  type PassBacEtat,
} from '../utils/passBac';
import {
  chargerFiliere,
  getPrixPassBac,
  type FiliereBac,
} from '../utils/filiere';
import { nb } from '../utils/dates';
import { BdiLtr } from './BdiLtr';

interface Props {
  passActif: boolean;
  passEtat?: PassBacEtat;
  filiere?: FiliereBac;
  onActiver: () => void;
}

export default function PassBacTopBanner({
  passActif,
  passEtat,
  filiere: filiereProp,
  onActiver,
}: Props) {
  const filiereActive: FiliereBac = filiereProp ?? chargerFiliere();
  const etatEffectif: Pick<PassBacEtat, 'actif' | 'tier'> = passEtat ?? {
    actif: passActif,
    tier: passActif ? 'sciences' : undefined,
  };

  if (aPassPourFiliere(etatEffectif, filiereActive)) return null;

  const estUpgradeMathVersSciences =
    etatEffectif.actif &&
    etatEffectif.tier === 'math' &&
    filiereActive === 'sciences';
  const estMath = filiereActive === 'math';
  const prix = getPrixPassBac(filiereActive);

  return (
    <div
      dir="rtl"
      data-testid="passbac-root-banner"
      className="mx-auto max-w-5xl px-3 pt-2 sm:px-6"
    >
      <div className="flex min-h-[48px] items-center justify-between gap-2 rounded-2xl border border-[var(--studio-brass)]/40 bg-[var(--studio-brass-soft)] px-3 py-1.5 backdrop-blur-sm">
        <p className="flex min-w-0 items-center gap-1.5 text-[11px] font-extrabold leading-snug text-[var(--studio-brass)] sm:text-xs">
          <Sparkles className="h-3.5 w-3.5 shrink-0 text-[var(--studio-brass)]" aria-hidden="true" />
          {estUpgradeMathVersSciences ? (
            <span>
              باقة الرياضيات مفعّلة · افتح و5 ← و11 (باقة العلوم · <BdiLtr className="tnum">{nb(500)}</BdiLtr> دج)
            </span>
          ) : estMath ? (
            <span className="truncate">
              <BdiLtr>Pass Bac</BdiLtr> رياضيات · <BdiLtr className="tnum">{nb(prix)}</BdiLtr> دج حتى {LIBELLE_EXPIRATION_PASS_BAC_AR}
            </span>
          ) : (
            <>
              <span className="truncate sm:hidden">
                <BdiLtr>Pass Bac</BdiLtr> علوم · <BdiLtr className="tnum">{nb(prix)}</BdiLtr> دج حتى {LIBELLE_EXPIRATION_PASS_BAC_AR}
              </span>
              <span className="hidden truncate sm:inline">
                <BdiLtr>Pass Bac</BdiLtr> علوم · <BdiLtr className="tnum">{nb(prix)}</BdiLtr> دج · الوحدات <BdiLtr>4–11</BdiLtr> ومواضيع الباك حتى{' '}
                {LIBELLE_EXPIRATION_PASS_BAC_AR}
              </span>
            </>
          )}
        </p>

        <button
          type="button"
          data-testid="passbac-root-banner-btn"
          onClick={onActiver}
          className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-xl border border-[var(--studio-brass)] bg-[var(--studio-brass-soft)] px-3 text-xs font-black text-[var(--studio-brass)] shadow-xs transition hover:brightness-95 active:scale-[0.97]"
        >
          {estUpgradeMathVersSciences ? 'ترقية' : 'تفعيل'}
        </button>
      </div>
    </div>
  );
}
