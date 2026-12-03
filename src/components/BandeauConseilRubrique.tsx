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
      className={`carte border-forest/25 bg-sage-soft/55 p-3.5 ${className}`}
    >
      <div className="flex items-start gap-3">
        <img
          src="/mascotte.webp"
          alt="المستكشف"
          className="mt-0.5 h-10 w-10 shrink-0 object-contain"
        />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-extrabold text-forest">توجيه المستكشف</span>
            <div className="flex items-center gap-1.5">
              {paroleDisponible() && (
                <button
                  type="button"
                  onClick={lire}
                  aria-label={enLecture ? 'إيقاف القراءة الصوتية' : 'استمع إلى النصيحة'}
                  className={`inline-flex h-7 items-center gap-1 rounded-lg border px-2 text-[11px] font-extrabold transition-colors ${
                    enLecture
                      ? 'border-clay bg-clay-soft text-clay'
                      : 'border-line bg-paper text-ink-soft hover:border-forest hover:text-forest'
                  }`}
                >
                  <span className="block h-3.5 w-3.5">
                    <IcoHautParleur />
                  </span>
                  <span>{enLecture ? 'إيقاف' : 'استمع'}</span>
                </button>
              )}
              <button
                type="button"
                onClick={fermer}
                className="inline-flex h-7 items-center rounded-lg border border-forest/30 bg-paper px-2.5 text-[11px] font-extrabold text-forest transition-colors hover:bg-forest hover:text-paper"
              >
                فهمت
              </button>
            </div>
          </div>
          <p className="mt-1 text-xs font-bold leading-relaxed text-ink">{conseil.texteAr}</p>
          <p className="mt-1 text-[11.5px] font-semibold leading-relaxed text-ink-soft">
            <span className="font-extrabold text-forest">ابدأ بـ: </span>
            {conseil.actionAr}
          </p>
        </div>
      </div>
    </aside>
  );
}
