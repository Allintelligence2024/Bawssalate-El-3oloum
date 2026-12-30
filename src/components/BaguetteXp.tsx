// شارة الخبرة (XP) وسُلّم الأيام المتتالية — أعلى يسار الشاشة.
// أرقام بالحروف العربية، بلا نسبة مئوية، وبلا عرض «خسارة سلسلة» (القاعدة المضادة للقلق).

import { useEffect, useRef, useState } from 'react';
import type { Etat } from '../types';
import { nb, joursNb } from '../utils/dates';
import { WILAYA_PAR_CODE } from '../data/wilayas';
import { EVENT_BAC_EPISODES_MAJ } from '../utils/bacEpisodes';
import { EVENT_METHODO_V3_MAJ } from '../utils/methodoStore';
import { detailXp, joursConsecutifsAvecBouclier, niveauDe, xpDe, xpTexte } from '../utils/xp';
import { syncActive } from '../utils/sync';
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
  const [versionExterne, setVersionExterne] = useState(0);
  useEffect(() => {
    const maj = () => setVersionExterne((v) => v + 1);
    window.addEventListener(EVENT_METHODO_V3_MAJ, maj);
    window.addEventListener(EVENT_BAC_EPISODES_MAJ, maj);
    window.addEventListener('storage', maj);
    return () => {
      window.removeEventListener(EVENT_METHODO_V3_MAJ, maj);
      window.removeEventListener(EVENT_BAC_EPISODES_MAJ, maj);
      window.removeEventListener('storage', maj);
    };
  }, []);
  void versionExterne;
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

  // وميض خفيف عند ربح نقاط داخل الشارة نفسها — يختفي بعد 2.5 ثانية أو فور تبديل الصفحة.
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

  const jours = joursConsecutifsAvecBouclier(etat.journal, etat.rythmeBienveillant?.joursRepos);
  const niveau = niveauDe(xp);
  const wilaya = etat.compte ? WILAYA_PAR_CODE[etat.compte.wilaya] : undefined;
  const syncDisponible = syncActive();
  const lignes = detailXp(etat);

  return (
    <div ref={conteneurRef} className="relative">
      <button
        type="button"
        onClick={() => setOuvert((o) => !o)}
        aria-expanded={ouvert}
        aria-label="نقاط الخبرة وأيام النشاط"
        className={`flex h-9 items-center gap-1.5 rounded-xl border px-2 py-1 text-start shadow-sm transition active:scale-[0.97] sm:h-10 sm:gap-2 sm:px-2.5 ${
          gain
            ? 'border-[var(--studio-success-border)] bg-[var(--studio-emerald-soft)]'
            : 'border-[var(--studio-border)] bg-[var(--studio-surface)] hover:border-[var(--studio-emerald)]/35'
        }`}
      >
        <span
          className="grid h-6 w-6 shrink-0 place-items-center rounded-[8px] border border-[var(--studio-success-border)] bg-[var(--studio-emerald-soft)] text-[var(--studio-emerald)] sm:h-7 sm:w-7 sm:rounded-[9px]"
          aria-hidden="true"
        >
          <IcoEclair className="h-3.5 w-3.5" />
        </span>
        <span className="flex flex-col justify-center leading-none">
          <span
            data-testid="header-xp-value"
            className="tnum block whitespace-nowrap text-xs font-black leading-none text-[var(--studio-ink)]"
          >
            <BdiLtr>{gain ?? xpTexte(xp)}</BdiLtr>
          </span>
          <span className="mt-1 hidden items-center gap-1 whitespace-nowrap text-[10px] font-bold leading-none text-mute sm:flex">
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
              <li key={l.id} className="flex items-center justify-between gap-2 text-xs">
                <span className="text-mute">{l.label}</span>
                <span className="tnum font-bold text-ink-soft">
                  {l.unitaire !== undefined ? (
                    <BdiLtr>{`${nb(l.compte)} × ${nb(l.unitaire)}`}</BdiLtr>
                  ) : l.points > 0 ? (
                    <>
                      {nb(l.compte)} خطوة (<BdiLtr>{`+${nb(l.points)} XP`}</BdiLtr>)
                    </>
                  ) : (
                    `${nb(l.compte)} خطوة`
                  )}
                </span>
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
                {syncDisponible ? 'أنشئ حسابًا (اختياري)' : 'أنشئ ملفّك المحلي (اختياري)'}
              </button>
              <p className="mt-2 text-xs leading-relaxed text-mute">
                {syncDisponible
                  ? 'الحساب لا يلزم للمراجعة: يضيف مزامنة اختيارية لملخّص تقدّمك. كل ما فعلته الآن يبقى محفوظًا.'
                  : 'الحساب غير مطلوب للمراجعة؛ كل تقدّمك محفوظ محليًّا ويمكنك نقله لهاتف آخر عبر «تصدير نسختي» في «مستواي › إعداداتي».'}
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
                الخروج لا يمسح مسوّدات البوصلة. امسحها من «دفتر التجربة» أو بإعادة الضبط في «مستواي» قبل تسليم جهاز مشترك.
              </p>
            </>
          )}
        </div>
      )}
    </div>
  );
}
