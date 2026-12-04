// src/components/BandeauConseilRubrique.tsx
// شريط نصيحة «المستكشف» المتناوب عند دخول الأقسام («ابدأ بـ:» + «فهمت» + قراءة صوتية).

import { useEffect, useState } from 'react';
import type { RubriqueApp } from '../data/moustakchifCoach';
import { marquerConseilCompris, obtenirConseilRubrique } from '../utils/conseilRubrique';
import { arreterVoixArabe, lireVoixArabe, paroleDisponible } from '../utils/paroleAr';
import { IcoHautParleur } from './Icones';

interface Props {
  rubrique: RubriqueApp;
  className?: string;
}

export default function BandeauConseilRubrique({ rubrique, className = '' }: Props) {
  const [conseil, setConseil] = useState(() => obtenirConseilRubrique(rubrique));
  const [enLecture, setEnLecture] = useState(false);

  useEffect(() => {
    setConseil(obtenirConseilRubrique(rubrique));
    arreterVoixArabe();
    setEnLecture(false);
    return () => {
      arreterVoixArabe();
    };
  }, [rubrique]);

  if (!conseil) return null;

  function lire() {
    if (!conseil) return;
    if (enLecture) {
      arreterVoixArabe();
      setEnLecture(false);
      return;
    }
    const ok = lireVoixArabe(`${conseil.texteAr} ${conseil.actionAr}`, {
      onDebut: () => setEnLecture(true),
      onFin: () => setEnLecture(false),
    });
    if (!ok) setEnLecture(false);
  }

  function fermer() {
    if (!conseil) return;
    arreterVoixArabe();
    setEnLecture(false);
    marquerConseilCompris(rubrique, conseil.id);
    setConseil(null);
  }

  return (
    <aside
      dir="rtl"
      aria-label="نصيحة المستكشف للقسم"
      className={`rounded-2xl border border-forest/20 bg-sage-soft/50 px-3 py-2 ${className}`}
    >
      <div className="flex items-center gap-2">
        <img
          src="/mascotte.webp"
          alt="المستكشف"
          width={24}
          height={24}
          className="h-6 w-6 shrink-0 object-contain"
        />
        <p className="min-w-0 flex-1 truncate text-xs font-bold text-ink" title={`${conseil.texteAr} — ${conseil.actionAr}`}>
          <span className="font-extrabold text-forest">توجيه: </span>
          {conseil.actionAr || conseil.texteAr}
        </p>
        <div className="flex shrink-0 items-center gap-1">
          {paroleDisponible() && (
            <button
              type="button"
              onClick={lire}
              aria-label={enLecture ? 'إيقاف القراءة الصوتية' : 'استمع إلى النصيحة'}
              className={`inline-flex h-7 w-7 items-center justify-center rounded-lg border transition-colors ${
                enLecture
                  ? 'border-clay bg-clay-soft text-clay'
                  : 'border-line bg-paper text-ink-soft hover:border-forest hover:text-forest'
              }`}
            >
              <span className="block h-3.5 w-3.5">
                <IcoHautParleur />
              </span>
            </button>
          )}
          <button
            type="button"
            onClick={fermer}
            className="inline-flex h-7 items-center rounded-lg border border-forest/30 bg-paper px-2 text-[11px] font-extrabold text-forest transition-colors hover:bg-forest hover:text-paper"
          >
            فهمت
          </button>
        </div>
      </div>
    </aside>
  );
}
