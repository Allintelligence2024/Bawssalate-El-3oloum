// شريط علوي رفيع لـ Pass Bac (سطر واحد ~48px) يظهر فقط في الصفحات الجذرية الأربع
// عندما يكون التلميذ في النسخة المجانية، ويختفي فور فتح أي صفحة فرعية أو تفعيل Pass Bac.

import { Sparkles } from 'lucide-react';
import {
  LIBELLE_EXPIRATION_PASS_BAC_AR,
  PRIX_PASS_BAC_DA,
} from '../utils/passBac';
import { nb } from '../utils/dates';
import { BdiLtr } from './BdiLtr';

interface Props {
  passActif: boolean;
  onActiver: () => void;
}

export default function PassBacTopBanner({ passActif, onActiver }: Props) {
  if (passActif) return null;

  return (
    <div
      dir="rtl"
      data-testid="passbac-root-banner"
      className="mx-auto max-w-5xl px-3 pt-2 sm:px-6"
    >
      <div className="flex min-h-[48px] items-center justify-between gap-2 rounded-2xl border border-[#D4AF37]/40 bg-amber-400/12 px-3 py-1.5 backdrop-blur-sm dark:border-[#D4AF37]/35 dark:bg-amber-400/10">
        <p className="flex min-w-0 items-center gap-1.5 truncate text-[11.5px] font-extrabold leading-tight text-amber-950 dark:text-amber-100 sm:text-xs">
          <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#D4AF37]" aria-hidden="true" />
          <span className="truncate sm:hidden">
            <BdiLtr>Pass Bac</BdiLtr> · {nb(PRIX_PASS_BAC_DA)} دج حتى {LIBELLE_EXPIRATION_PASS_BAC_AR}
          </span>
          <span className="hidden truncate sm:inline">
            <BdiLtr>Pass Bac</BdiLtr> · {nb(PRIX_PASS_BAC_DA)} دج · الوحدات <BdiLtr>3–11</BdiLtr> ومواضيع الباك حتى{' '}
            {LIBELLE_EXPIRATION_PASS_BAC_AR}
          </span>
        </p>

        <button
          type="button"
          data-testid="passbac-root-banner-btn"
          onClick={onActiver}
          className="inline-flex min-h-[34px] shrink-0 items-center justify-center rounded-xl border border-[#c89f3d] bg-[#D4AF37] px-3 text-[11px] font-black text-[#1b1406] shadow-xs transition hover:brightness-95 active:scale-[0.97]"
        >
          تفعيل
        </button>
      </div>
    </div>
  );
}
