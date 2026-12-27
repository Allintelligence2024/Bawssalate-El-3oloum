// بوصلة العلوم — المرافق البيداغوجي لتطبيق «بوصلة العلوم»، مع قراءة صوتية فورية عند الطلب.
// بلا إيموجي: الحالات نص عربي واضح والرموز SVG.

import { useEffect, useState } from 'react';
import { arreterVoixArabe, lireVoixArabe, paroleDisponible } from '../utils/paroleAr';
import BoussoleMark from './BoussoleMark';

export type HumeurGuide = 'accueil' | 'reflexion' | 'encouragement' | 'piege' | 'victoire';

interface Props {
  message: string;
  compact?: boolean;
  tone?: 'forest' | 'gold' | 'paper';
  humeur?: HumeurGuide;
  /** إخفاء الشعار المصغّر إذا كان ظاهرًا بالفعل في مكان آخر من الشاشة. */
  sansPortrait?: boolean;
}

export const HUMEUR_GUIDE: Record<HumeurGuide, { etiquette: string; ton: 'forest' | 'gold' | 'paper' }> = {
  accueil: { etiquette: 'يفتح الحصة', ton: 'forest' },
  reflexion: { etiquette: 'يفكّر معك', ton: 'paper' },
  encouragement: { etiquette: 'يشجّعك', ton: 'gold' },
  piege: { etiquette: 'ينبّهك إلى فخّ', ton: 'gold' },
  victoire: { etiquette: 'يفرح معك', ton: 'gold' },
};

export default function MascotteKunz({
  message,
  compact = false,
  tone,
  humeur = 'accueil',
  sansPortrait = false,
}: Props) {
  const [enLecture, setEnLecture] = useState(false);
  const tonalite = tone ?? HUMEUR_GUIDE[humeur].ton;
  const tones = {
    forest: 'border-sage bg-sage-soft text-forest-deep',
    gold: 'border-gold-soft bg-gold-soft/60 text-forest-deep',
    paper: 'border-line bg-paper text-ink',
  };

  useEffect(() => {
    setEnLecture(false);
  }, [message]);

  const voixOk = paroleDisponible();

  function basculerLecture(): void {
    if (enLecture) {
      arreterVoixArabe();
      setEnLecture(false);
      return;
    }
    const lance = lireVoixArabe(message, {
      onDebut: () => setEnLecture(true),
      onFin: () => setEnLecture(false),
    });
    if (!lance) setEnLecture(false);
  }

  return (
    <div
      className={`group relative flex items-center gap-3 overflow-hidden rounded-2xl border p-3 shadow-[0_6px_18px_-14px_rgba(20,61,46,0.5)] ${tones[tonalite]}`}
      dir="rtl"
    >
      {!sansPortrait && (
        <BoussoleMark
          size={compact ? 44 : 56}
          withRingBg
          ariaLabel="بوصلة العلوم"
        />
      )}
      <div className="relative min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <p className="truncate text-[10px] font-extrabold tracking-wide opacity-75">
            بوصلة العلوم
          </p>
          <div className="flex shrink-0 items-center gap-1.5">
            {voixOk && (
              <button
                type="button"
                onClick={basculerLecture}
                aria-label={enLecture ? 'إيقاف صوت البوصلة' : 'استمع إلى البوصلة'}
                className="inline-flex h-6 items-center gap-1 rounded-full border border-current/25 bg-paper/70 px-2 text-[10px] font-black transition-colors hover:bg-paper"
              >
                <span aria-hidden="true">{enLecture ? '■' : '▶'}</span>
                <span>{enLecture ? 'إيقاف' : 'اسمع'}</span>
              </button>
            )}
            <span className="shrink-0 rounded-full border border-current/20 px-2 py-0.5 text-[9px] font-black opacity-80">
              {HUMEUR_GUIDE[humeur].etiquette}
            </span>
          </div>
        </div>
        <p className={`${compact ? 'text-xs' : 'text-sm'} mt-1 font-bold leading-relaxed`}>
          {message}
        </p>
      </div>
    </div>
  );
}
