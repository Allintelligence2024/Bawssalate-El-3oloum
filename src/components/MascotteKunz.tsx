// المستكشف — المرافق البيداغوجي لتطبيق «بوصلة العلوم»، مع قراءة صوتية فورية عند الطلب.
// بلا إيموجي: الحالات نص عربي واضح والرموز SVG.

import { useEffect, useState } from 'react';
import { arreterVoixArabe, lireVoixArabe, paroleDisponible } from '../utils/paroleAr';

export type HumeurGuide = 'accueil' | 'reflexion' | 'encouragement' | 'piege' | 'victoire';

interface Props {
  message: string;
  compact?: boolean;
  tone?: 'forest' | 'gold' | 'paper';
  humeur?: HumeurGuide;
  /** إخفاء الصورة المصغّرة إذا كان المستكشف ظاهرًا بالفعل في مكان آخر من الشاشة. */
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
        <>
          <span
            aria-hidden
            className="pointer-events-none absolute -bottom-6 h-20 w-20 rounded-full bg-gold/20 blur-2xl transition-opacity duration-300 group-hover:opacity-100 sm:opacity-70"
            style={{ insetInlineStart: '0.25rem' }}
          />
          <img
            src="/mascotte.webp"
            alt="المستكشف · بوصلة العلوم"
            className={`${
              compact ? 'h-14 w-14' : 'h-20 w-20'
            } relative shrink-0 object-contain transition-transform duration-300 group-hover:-rotate-3 group-hover:scale-105`}
          />
        </>
      )}
      <div className="relative min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <p className="truncate text-[10px] font-extrabold tracking-wide opacity-75">
            المستكشف · بوصلة العلوم
          </p>
          <div className="flex shrink-0 items-center gap-1.5">
            {voixOk && (
              <button
                type="button"
                onClick={basculerLecture}
                aria-label={enLecture ? 'إيقاف صوت المستكشف' : 'استمع إلى المستكشف'}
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
