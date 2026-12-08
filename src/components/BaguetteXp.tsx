// شارة الخبرة (XP) وسُلّم الأيام المتتالية — أعلى يسار الشاشة.
// أرقام بالحروف العربية، بلا نسبة مئوية، وبلا عرض «خسارة سلسلة» (القاعدة المضادة للقلق).

import { useEffect, useRef, useState } from 'react';
import type { Etat } from '../types';
import { nb, joursNb } from '../utils/dates';
import { WILAYA_PAR_CODE } from '../data/wilayas';
import { VALEURS, joursConsecutifs, niveauDe, xpDe, xpTexte } from '../utils/xp';
import { etapesFaites } from '../utils/bacPasAPas';
// Icônes SVG au lieu des symboles textuels (⚡ 🔥 ▲ ▼) : ces caractères manquent
// dans la police arabe et sortaient en carrés vides sur certains appareils.
import { IcoChevron, IcoEclair, IcoFlamme } from './Icones';
import { BdiLtr } from './BdiLtr';

interface Props {
  etat: Etat;
  onDeconnexion?: () => void;
  /** Mode invité : ouvrir la création de compte, sans rien perdre. */
  onCreerCompte?: () => void;
  /** Clef de vue courante : efface immédiatement le toast XP lors d'un changement d'écran. */
  resetKey?: string;
}

// آخر قيمة XP عُرضت (في مستوى الوحدة — تبقى بعد إخفاء الشارة أو إعادة تركيبها)
let dernierXpVu: number | null = null;

export default function BaguetteXp({ etat, onDeconnexion, onCreerCompte, resetKey }: Props) {
  const [ouvert, setOuvert] = useState(false);
  const [gain, setGain] = useState<string | null>(null);
  const xp = xpDe(etat);
  const minuteur = useRef<ReturnType<typeof setTimeout> | null>(null);
  const conteneurRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setGain(null);
    if (minuteur.current) {
      clearTimeout(minuteur.current);
      minuteur.current = null;
    }
  }, [resetKey]);

  useEffect(() => {
    if (!ouvert) return;
    const surClicExterieur = (e: PointerEvent) => {
      if (conteneurRef.current && !conteneurRef.current.contains(e.target as Node)) {
        setOuvert(false);
      }
    };
    const surTouche = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOuvert(false);
    };
    document.addEventListener('pointerdown', surClicExterieur);
    document.addEventListener('keydown', surTouche);
    return () => {
      document.removeEventListener('pointerdown', surClicExterieur);
      document.removeEventListener('keydown', surTouche);
    };
  }, [ouvert]);

  // وميض خفيف عند ربح نقاط — يختفي بعد 2.5 ثانية أو فور تبديل الصفحة.
  useEffect(() => {
    const av = dernierXpVu;
    dernierXpVu = xp;
    if (av === null || xp <= av) return;
    setGain(`+${xpTexte(xp - av)}`);
    if (minuteur.current) clearTimeout(minuteur.current);
    minuteur.current = setTimeout(() => setGain(null), 2500);
    return () => {
      if (minuteur.current) clearTimeout(minuteur.current);
    };
  }, [xp]);

  const jours = joursConsecutifs(etat.journal);
  const niveau = niveauDe(xp);
  const wilaya = etat.compte ? WILAYA_PAR_CODE[etat.compte.wilaya] : undefined;

  const phases = Object.values(etat.progression).reduce((s, p) => s + p.phases.length, 0);
  const lecons = Object.values(etat.progression).filter((p) => p.statut === 'terminee').length;
  const jalons = Object.values(etat.jalons).filter((j) => j.fait).length;
  const ateliers = Object.values(etat.ateliers ?? {}).filter((a) => a.fait).length;
  const drills = Object.keys(etat.drills ?? {}).length;

  const lignes: { label: string; valeur: string }[] = [
    { label: 'مراحل مُنجزة', valeur: `${nb(phases)} × ${nb(VALEURS.phase)}` },
    { label: 'دروس مُتمّمة', valeur: `${nb(lecons)} × ${nb(VALEURS.lecon)}` },
    { label: 'جسور مكتوبة', valeur: `${nb(jalons)} × ${nb(VALEURS.jalon)}` },
    { label: 'ورشات منجزة', valeur: `${nb(ateliers)} × ${nb(VALEURS.atelier)}` },
    { label: 'تدريبات مُجابة', valeur: `${nb(drills)} × ${nb(VALEURS.drill)}` },
    {
      label: 'خطوات الباك',
      valeur: `${nb(etapesFaites(etat))} خطوة`,
    },
    {
      label: 'فخاخ مصطادة',
      valeur: `${nb(Object.keys(etat.fakh ?? {}).length)} × ${nb(VALEURS.fakh)}`,
    },
    {
      label: 'تركيز مسجّل',
      valeur: `${nb(Math.floor(etat.minutesTotales / 30))} × ${nb(VALEURS.demiHeure)}`,
    },
  ];

  return (
    <div ref={conteneurRef} className="relative">
      <button
        type="button"
        onClick={() => setOuvert((o) => !o)}
        aria-expanded={ouvert}
        aria-label="نقاط الخبرة وأيام النشاط"
        className="flex h-9 items-center gap-1.5 rounded-xl border border-line bg-surface px-2 text-start shadow-sm transition hover:border-gold/45 active:scale-[0.97] sm:h-auto sm:gap-2 sm:px-2.5 sm:py-1.5"
      >
        <span
          className="grid h-6 w-6 shrink-0 place-items-center rounded-[8px] border border-honey-line bg-gold-soft text-honey-ink sm:h-7 sm:w-7 sm:rounded-[9px]"
          aria-hidden="true"
        >
          <IcoEclair className="h-3.5 w-3.5" />
        </span>
        <span className="leading-tight">
          <span className="tnum block whitespace-nowrap text-[11.5px] font-black text-forest-deep sm:text-[12px]">
            <BdiLtr>{xpTexte(xp)}</BdiLtr>
          </span>
          <span className="mt-0.5 hidden items-center gap-1 whitespace-nowrap text-[10px] font-bold text-mute sm:flex">
            <span className="flex items-center gap-1">
              <span className={jours > 0 ? 'h-3 w-3 text-honey-ink' : 'h-3 w-3 text-mute'} aria-hidden="true">
                <IcoFlamme />
              </span>
              {jours > 0 ? joursNb(jours) : 'ابدأ اليوم'}
            </span>
            <span className="h-2.5 w-2.5 text-mute/70">
              <IcoChevron ouvert={ouvert} />
            </span>
          </span>
        </span>
      </button>

      {gain && (
        <span className="animate-pop-in pointer-events-none absolute left-0 top-full mt-1.5 rounded-full border border-gold/50 bg-gold-soft px-2.5 py-1 text-[11px] font-black text-forest-deep shadow-lg">
          <BdiLtr>{gain}</BdiLtr>
        </span>
      )}

      {ouvert && (
        <div className="animate-pop-in absolute left-0 top-full z-50 mt-2 w-[19rem] rounded-3xl border border-line bg-paper p-4 shadow-[0_24px_60px_rgba(0,0,0,0.35)]">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-forest text-lg font-black text-paper">
              {(etat.compte?.email ?? '؟').trim().charAt(0).toUpperCase()}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold">
                {etat.compte?.email ?? (etat.modeInvite ? 'زائر · بلا حساب' : 'بدون حساب')}
              </p>
              <p className="truncate text-[11px] text-mute">
                {wilaya ? `${wilaya.nom} — ${etat.compte?.daira}` : 'تقدّمك محفوظ على هذا الجهاز'}
              </p>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 border-b border-line pb-3 text-xs font-extrabold text-forest-deep">
            <span>{niveau.nom}</span>
            <span className="text-mute" aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 text-honey-ink tnum">
              <span className="h-3.5 w-3.5" aria-hidden="true">
                <IcoFlamme />
              </span>
              {joursNb(jours)}
            </span>
            <span className="text-mute" aria-hidden="true">·</span>
            <span className="tnum">
              <BdiLtr>{xpTexte(xp)}</BdiLtr>
            </span>
          </div>

          <p className="eyebrow mt-4">من أين تأتي نقاطك</p>
          <ul className="mt-2 space-y-1.5">
            {lignes.map((l) => (
              <li key={l.label} className="flex items-center justify-between gap-2 text-xs">
                <span className="text-mute">{l.label}</span>
                <span className="tnum font-bold text-ink-soft">{l.valeur}</span>
              </li>
            ))}
          </ul>

          {!etat.compte && onCreerCompte && (
            <>
              <button
                type="button"
                onClick={() => {
                  setOuvert(false);
                  onCreerCompte();
                }}
                className="btn btn-primary mt-4 w-full text-sm"
              >
                أنشئ حسابًا (اختياري)
              </button>
              <p className="mt-2 text-xs leading-relaxed text-mute">
                الحساب لا يلزم للمراجعة: يضيف نقل تقدّمك إلى هاتف آخر ومزامنة اختيارية. كل ما فعلته الآن يبقى محفوظًا.
              </p>
            </>
          )}

          {onDeconnexion && (
            <>
              <button
                type="button"
                onClick={() => {
                  setOuvert(false);
                  onDeconnexion();
                }}
                className="btn btn-ghost mt-4 w-full text-sm"
              >
                تسجيل الخروج
              </button>
              <p className="mt-2 text-xs leading-relaxed text-mute">
                الخروج لا يمسح مسوّدات البوصلة. امسحها من «دفتر التجربة» أو بإعادة الضبط في «أنا» قبل تسليم جهاز مشترك.
              </p>
            </>
          )}
        </div>
      )}
    </div>
  );
}
