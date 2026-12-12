// src/components/masari/UnitReelCard.tsx
// بطاقة الوحدة الدراسية بنمط قائمة دروس رأسية واضحة وناضجة:
// عدّاد دروس مطابق 100% للشريط العلوي (دون احتساب جسر الوحدة كدرس)،
// عناوين كاملة غير مقطوعة (حتى سطرين)، وجسر الوحدة كبطاقة حوصلة مستقلة أسفل الدروس.

import { useMemo } from 'react';
import { ArrowLeft, CheckCircle2, ChevronLeft, Compass, Crown, Lock } from 'lucide-react';
import {
  UNITE_PAR_ID,
  cleItem,
  titreItem,
  type ItemChemin,
} from '../../data/programme';
import {
  demanderPassBac,
  estPassBacActif,
  peutOuvrirItemProgramme,
} from '../../utils/passBac';
import {
  MASARI_UNITES,
  calculerEtatNoeud,
  itemsUniteComplets,
  type MasariDomaineMeta,
  type StatutNoeudMasari,
} from '../../data/masariReels';
import { nb } from '../../utils/dates';
import { sonClic } from '../../utils/son';
import type { Etat } from '../../types';
import { BdiLtr } from '../BdiLtr';

export interface SelectionNoeud {
  item: ItemChemin;
  uniteId: string;
  statut: StatutNoeudMasari;
}

interface Props {
  uniteId: string;
  domaineMeta: MasariDomaineMeta;
  etat: Etat;
  cleSuivantGlobal: string | null;
  estDerniereUnite: boolean;
  titreUniteSuivante?: string;
  popNodeCle: string | null;
  mascotMessageOverride?: string | null;
  cheering?: boolean;
  onSelectNoeud: (sel: SelectionNoeud) => void;
  onAllerUniteSuivante?: () => void;
  onAllerDomaineSuivant?: () => void;
  onOuvrirExamenDemain?: (uniteId: string) => void;
  passActif?: boolean;
  cardRef?: (el: HTMLElement | null) => void;
}

export default function UnitReelCard({
  uniteId,
  domaineMeta,
  etat,
  cleSuivantGlobal,
  estDerniereUnite,
  titreUniteSuivante,
  popNodeCle,
  onSelectNoeud,
  onAllerUniteSuivante,
  onAllerDomaineSuivant,
  onOuvrirExamenDemain,
  passActif,
  cardRef,
}: Props) {
  const estPassActif = passActif ?? estPassBacActif();
  const unite = UNITE_PAR_ID[uniteId];
  const uniteMeta = MASARI_UNITES[uniteId];
  const items = useMemo(() => itemsUniteComplets(uniteId), [uniteId]);

  const cleFocal = useMemo(() => {
    const matchGlobal = items.find(
      (it) =>
        cleItem(it) === cleSuivantGlobal &&
        calculerEtatNoeud(etat, it, null).state === 'dead',
    );
    if (matchGlobal) return cleItem(matchGlobal);
    const firstDead = items.find((it) => calculerEtatNoeud(etat, it, null).state === 'dead');
    return firstDead ? cleItem(firstDead) : null;
  }, [etat, items, cleSuivantGlobal]);

  const statuts = useMemo(
    () => items.map((it) => calculerEtatNoeud(etat, it, cleFocal)),
    [etat, items, cleFocal],
  );

  // فصل الدروس الرسمية للوحدة عن «جسر الوحدة» لضمان تطابق العدّاد 100% مع الشريط العلوي
  const leconsAvecStatut = useMemo(
    () =>
      items
        .map((item, idx) => ({ item, statut: statuts[idx] }))
        .filter((entry) => entry.item.type === 'lecon'),
    [items, statuts],
  );

  const jalonEntry = useMemo(() => {
    const idx = items.findIndex((it) => it.type === 'jalon');
    return idx >= 0 ? { item: items[idx], statut: statuts[idx] } : null;
  }, [items, statuts]);

  const totalLecons = unite.lessonIds.length;
  const leconsTerminees = useMemo(
    () => unite.lessonIds.filter((id) => etat.progression[id]?.statut === 'terminee').length,
    [etat.progression, unite.lessonIds],
  );
  const leconsDorees = useMemo(
    () => leconsAvecStatut.filter((entry) => entry.statut.state === 'golden').length,
    [leconsAvecStatut],
  );
  const pct = Math.round((leconsTerminees / Math.max(totalLecons, 1)) * 100);
  const toutTermine = leconsTerminees === totalLecons && totalLecons > 0;
  const toutOr = leconsDorees === totalLecons && totalLecons > 0;

  return (
    <section
      ref={cardRef}
      data-unit-id={uniteId}
      data-testid={`unit-lesson-studio-${uniteId}`}
      aria-label={`الوحدة ${nb(unite.numero)}: ${unite.titre}`}
      className="studio-card relative overflow-hidden rounded-3xl p-3.5 sm:p-5"
      style={{ '--masari-glow': domaineMeta.glowRgba } as React.CSSProperties}
    >
      {/* ترويسة الوحدة: نفس عدّاد الدروس تمامًا كالشريط العلوي */}
      <div
        className="relative z-10 overflow-hidden rounded-2xl px-4 py-3 text-on-primary shadow-md"
        style={{
          background: uniteMeta.bannerBg,
          borderBottom: `4px solid ${uniteMeta.bannerLip}`,
        }}
      >
        <div
          className="pointer-events-none absolute -left-8 -top-10 h-28 w-28 rounded-full border border-white/15"
          aria-hidden="true"
        />
        <div className="relative z-10 flex items-start justify-between gap-2.5">
          <div className="min-w-0 flex-1">
            <div className="mb-1 flex flex-wrap items-center gap-1.5">
              <span className="rounded-full bg-white/18 px-2 py-0.5 text-[10.5px] font-extrabold">
                الوحدة {nb(unite.numero)}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-200/35 bg-amber-300/20 px-2 py-0.5 text-[10.5px] font-extrabold text-amber-100">
                <span>وزن الباك</span>
                <BdiLtr className="tnum">{nb(unite.poidsBac)}/5</BdiLtr>
                <span aria-hidden="true">★</span>
              </span>
              {toutOr && (
                <span className="rounded-full bg-amber-300 px-2 py-0.5 text-[10.5px] font-black text-amber-950">
                  إتقان الباك
                </span>
              )}
            </div>
            <h1 className="text-[17px] font-black leading-snug text-on-primary sm:text-[19px]">
              {unite.titre}
            </h1>
          </div>

          <div className="flex-none text-left">
            <div className="tnum text-[14px] font-black leading-none">
              <BdiLtr>{nb(leconsTerminees)}/{nb(totalLecons)}</BdiLtr>
            </div>
            <div className="mt-1 text-[10px] font-extrabold text-on-primary/85">
              {toutOr ? 'إتقان ذهبي' : toutTermine ? 'مكتملة' : <BdiLtr>{nb(pct)}%</BdiLtr>}
            </div>
          </div>
        </div>

        <div className="relative z-10 mt-2.5 flex items-center gap-2">
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-black/25 p-[1.5px]">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                toutOr
                  ? 'bg-gradient-to-l from-[#fff199] via-[#e8ae29] to-[#ffe066]'
                  : 'bg-gradient-to-l from-[#7ce350] to-[#b5f289]'
              }`}
              style={{ width: `${Math.max(leconsTerminees > 0 ? 6 : 0, pct)}%` }}
            />
          </div>
          {onOuvrirExamenDemain && (
            <button
              type="button"
              data-testid={`unit-survie-${uniteId}`}
              onClick={() => {
                sonClic();
                onOuvrirExamenDemain(uniteId);
              }}
              className="shrink-0 whitespace-nowrap rounded-lg border border-amber-200/45 bg-black/25 px-2.5 py-1 text-[10.5px] font-extrabold text-amber-100 transition-colors hover:bg-black/40"
            >
              فرض قريبًا ⚡
            </button>
          )}
        </div>
      </div>

      {/* قائمة دروس الوحدة الرأسية الناضجة — سطر واضح لكل درس وعنوان كامل بلا بتر */}
      <div className="mt-3.5 space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-xs font-black text-[var(--studio-ink-muted)]">
            دروس الوحدة ({nb(totalLecons)})
          </h2>
          <span className="text-[11px] font-bold text-[var(--studio-ink-muted)]">
            اضغط على أي درس للبدء أو المراجعة
          </span>
        </div>

        <ol className="space-y-2" data-testid={`unit-lessons-list-${uniteId}`}>
          {leconsAvecStatut.map(({ item, statut }, idx) => {
            const label = titreItem(item);
            const verrouille = !peutOuvrirItemProgramme(item, estPassActif);
            const estFocal = statut.estFocal && !verrouille;
            const estPop = popNodeCle === statut.cle;
            const estOr = statut.state === 'golden' && !verrouille;
            const estFait = statut.state === 'alive' && !verrouille;

            const badgeEtat = verrouille
              ? 'Pass Bac'
              : estOr
                ? 'ذهبي'
                : estFait
                  ? 'مكتمل'
                  : statut.enCours
                    ? 'تابع'
                    : estFocal
                      ? 'ابدأ'
                      : 'جاهز';

            return (
              <li key={statut.cle}>
                <button
                  type="button"
                  data-testid={`masari-node-${statut.cle}`}
                  data-node-state={verrouille ? 'locked' : statut.state}
                  onClick={() => {
                    sonClic();
                    if (verrouille) {
                      demanderPassBac('programme');
                      return;
                    }
                    onSelectNoeud({ item, uniteId, statut });
                  }}
                  className={`group flex w-full items-center gap-3 rounded-2xl border px-3.5 py-3 text-right transition ${
                    estPop ? 'ring-2 ring-amber-400/70' : ''
                  } ${
                    verrouille
                      ? 'border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/60 opacity-85 hover:border-amber-400/50'
                      : estFocal
                        ? 'border-emerald-500/60 bg-[var(--studio-emerald-soft)]/50 shadow-xs hover:border-emerald-500'
                        : estOr
                          ? 'border-amber-400/50 bg-amber-500/8 hover:border-amber-400'
                          : estFait
                            ? 'border-emerald-500/35 bg-[var(--studio-surface)] hover:border-emerald-500/60'
                            : 'border-[var(--studio-border)] bg-[var(--studio-surface)] hover:border-emerald-500/45 hover:bg-[var(--studio-surface-muted)]/45'
                  }`}
                >
                  {/* رقم الدرس أو شارة الإنجاز */}
                  <span
                    className={`tnum grid h-9 w-9 shrink-0 place-items-center rounded-xl border text-xs font-black ${
                      verrouille
                        ? 'border-amber-500/35 bg-amber-500/12 text-amber-600 dark:text-amber-300'
                        : estOr
                          ? 'border-amber-400/60 bg-amber-400/20 text-amber-600 dark:text-amber-300'
                          : estFait
                            ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
                            : estFocal
                              ? 'border-emerald-500 bg-[var(--studio-emerald)] text-white'
                              : 'border-[var(--studio-border)] bg-[var(--studio-surface-muted)] text-[var(--studio-ink-muted)]'
                    }`}
                  >
                    {verrouille ? (
                      <Lock className="h-4 w-4" aria-hidden="true" />
                    ) : estOr ? (
                      <Crown className="h-4 w-4" aria-hidden="true" />
                    ) : estFait ? (
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <BdiLtr>{String(idx + 1).padStart(2, '0')}</BdiLtr>
                    )}
                  </span>

                  {/* عنوان الدرس الكامل (حتى سطرين دون أي truncate أو text-ellipsis) */}
                  <span className="min-w-0 flex-1">
                    <span
                      data-testid={`unit-lesson-title-${statut.cle}`}
                      className={`block text-[13.5px] font-black leading-snug ${
                        verrouille ? 'text-[var(--studio-ink-muted)]' : 'text-[var(--studio-ink)]'
                      }`}
                    >
                      {label}
                    </span>
                  </span>

                  {/* شارة الحالة + سهم الدخول */}
                  <span className="flex shrink-0 items-center gap-1.5">
                    <span
                      className={`rounded-lg px-2 py-0.5 text-[10.5px] font-extrabold ${
                        verrouille
                          ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                          : estFocal
                            ? 'bg-[var(--studio-emerald)] text-white'
                            : estOr
                              ? 'bg-amber-400/20 text-amber-700 dark:text-amber-300'
                              : estFait
                                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                : 'bg-[var(--studio-surface-muted)] text-[var(--studio-ink-muted)]'
                      }`}
                    >
                      {badgeEtat}
                    </span>
                    <ChevronLeft
                      className="h-4 w-4 text-[var(--studio-ink-muted)] transition-transform group-hover:-translate-x-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </button>
              </li>
            );
          })}
        </ol>

        {/* بطاقة جسر الوحدة المستقلة أسفل الدروس (لا تُحسب ضمن عدّاد الدروس) */}
        {jalonEntry && (() => {
          const { item, statut } = jalonEntry;
          const verrouille = !peutOuvrirItemProgramme(item, estPassActif);
          const estFait = statut.state !== 'dead' && !verrouille;
          return (
            <button
              type="button"
              data-testid={`masari-node-${statut.cle}`}
              data-node-state={verrouille ? 'locked' : statut.state}
              onClick={() => {
                sonClic();
                if (verrouille) {
                  demanderPassBac('programme');
                  return;
                }
                onSelectNoeud({ item, uniteId, statut });
              }}
              className={`group flex w-full items-center gap-3 rounded-2xl border border-dashed px-3.5 py-3 text-right transition ${
                verrouille
                  ? 'border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/50 opacity-85'
                  : estFait
                    ? 'border-amber-400/60 bg-amber-500/10 hover:border-amber-400'
                    : 'border-[var(--studio-brass-border)] bg-[var(--studio-surface-muted)]/55 hover:border-[var(--studio-brass)]'
              }`}
            >
              <span
                className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl border ${
                  verrouille
                    ? 'border-amber-500/35 bg-amber-500/12 text-amber-600 dark:text-amber-300'
                    : estFait
                      ? 'border-amber-400/60 bg-amber-400/20 text-amber-600 dark:text-amber-300'
                      : 'border-[var(--studio-brass-border)] bg-[var(--studio-surface)] text-[var(--studio-brass)]'
                }`}
              >
                {verrouille ? (
                  <Lock className="h-4 w-4" aria-hidden="true" />
                ) : estFait ? (
                  <Crown className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Compass className="h-4 w-4" aria-hidden="true" />
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[13px] font-black leading-snug text-[var(--studio-ink)]">
                  جسر الوحدة · حوصلة المفهوم
                </span>
                <span className="mt-0.5 block text-[11px] font-medium text-[var(--studio-ink-muted)]">
                  {estFait
                    ? 'تمّت الحوصلة العلمية للوحدة — يمكنك مراجعتها في أي وقت'
                    : 'محطة ربط المفاهيم بعد إتمام دروس الوحدة (غير محسوبة ضمن عدّاد الدروس)'}
                </span>
              </span>
              <ChevronLeft
                className="h-4 w-4 shrink-0 text-[var(--studio-ink-muted)] transition-transform group-hover:-translate-x-0.5"
                aria-hidden="true"
              />
            </button>
          );
        })()}
      </div>

      {/* تنقّل هادئ نحو الوحدة أو المجال التالي */}
      <div className="relative z-10 mt-3.5 flex justify-center border-t border-[var(--studio-border)] pt-3">
        {!estDerniereUnite && titreUniteSuivante ? (
          <button
            type="button"
            onClick={() => {
              sonClic();
              onAllerUniteSuivante?.();
            }}
            className="inline-flex min-h-9 items-center gap-2 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] px-3.5 py-1.5 text-[11.5px] font-extrabold text-[var(--studio-ink-muted)] transition-colors hover:border-emerald-500/45 hover:text-[var(--studio-emerald)]"
          >
            <span>الوحدة التالية: {titreUniteSuivante}</span>
            <ArrowLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              sonClic();
              onAllerDomaineSuivant?.();
            }}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-xl bg-[image:var(--gradient-primary)] px-4 py-1.5 text-[11.5px] font-extrabold text-on-primary shadow-sm transition-transform hover:scale-[1.01] active:scale-95"
          >
            <span>انتقل للمجال التالي</span>
            <ArrowLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          </button>
        )}
      </div>
    </section>
  );
}
