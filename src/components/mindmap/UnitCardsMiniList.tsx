// قائمة مصغّرة ومضغوطة لبطاقات الوحدة (أو نتائج البحث) — أسطر ~64-76px مع صور مصغّرة lazy
// وشارة حالة المراجعة الذاتية، دون أي أقفال تمنع المراجعة الحرّة.

import type { InfographieMindmap } from '../../data/mindmapInfographies';
import { titreLecon, UNITE_PAR_ID } from '../../data/programme';
import { urlMindmapInfographie } from '../../utils/illustrations';
import { nb } from '../../utils/dates';
import {
  estARevoir,
  estMaitrisee,
  regrouperCartesParLecon,
  type ProgressionCartesVisuelles,
} from '../../utils/visualCardsProgress';

interface Props {
  cartes: InfographieMindmap[];
  progression: ProgressionCartesVisuelles;
  afficherUnite?: boolean;
  onSelectionnerCarte: (carte: InfographieMindmap) => void;
}

export default function UnitCardsMiniList({
  cartes,
  progression,
  afficherUnite = false,
  onSelectionnerCarte,
}: Props) {
  const groupes = regrouperCartesParLecon(cartes);

  return (
    <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-paper">
      {groupes.map((groupe) => {
        const premiere = groupe.items[0];
        const estMultiple = groupe.items.length > 1;
        const toutesMaitrisees = groupe.items.every((c) => estMaitrisee(progression, c.id));
        const auMoinsARevoir = groupe.items.some((c) => estARevoir(progression, c.id));
        const unite = UNITE_PAR_ID[premiere.uniteId];
        const titreOfficiel = titreLecon(premiere.lessonId);
        const sousTitre = afficherUnite && unite
          ? `و${nb(unite.numero)} · ${premiere.badgeTypeAr}`
          : premiere.titreCourtAr !== titreOfficiel
            ? premiere.badgeTypeAr
            : premiere.sousTitreAr;

        return (
          <li key={groupe.lessonId}>
            <button
              type="button"
              onClick={() => onSelectionnerCarte(premiere)}
              className="flex min-h-[68px] w-full items-center gap-3 px-3 py-2.5 text-right transition-colors hover:bg-sage-soft/45 active:bg-sage-soft/70"
            >
              {/* صورة مصغّرة lazy على خلفية ورقية بيضاء في الوضعين الفاتح والداكن */}
              <span className="fond-schema-clair flex h-[42px] w-[56px] shrink-0 items-center justify-center overflow-hidden rounded-lg border border-line">
                <img
                  src={urlMindmapInfographie(premiere.fichier)}
                  alt={premiere.titreCourtAr}
                  width={56}
                  height={42}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </span>

              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-1.5">
                  <span className="truncate text-[13px] font-extrabold leading-snug text-ink">
                    {premiere.titreCourtAr}
                  </span>
                  {estMultiple && (
                    <span className="shrink-0 rounded-full bg-gold-soft px-1.5 py-0.5 text-[10px] font-extrabold text-honey-ink">
                      {groupe.items.length === 2 ? 'بطاقتان' : `${nb(groupe.items.length)} بطاقات`}
                    </span>
                  )}
                </span>
                <span className="mt-0.5 block truncate text-[11px] font-medium text-mute">
                  {sousTitre}
                </span>
              </span>

              {toutesMaitrisees ? (
                <span className="shrink-0 rounded-full bg-sage-soft px-2 py-0.5 text-[10px] font-extrabold text-forest-deep">
                  ✓ مضبوطة
                </span>
              ) : auMoinsARevoir ? (
                <span className="shrink-0 rounded-full bg-gold-soft px-2 py-0.5 text-[10px] font-extrabold text-honey-ink">
                  ↻ للمراجعة
                </span>
              ) : (
                <span aria-hidden className="shrink-0 text-sm font-bold text-mute">
                  ←
                </span>
              )}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
