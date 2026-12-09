// مساري — خريطة التعلّم التفاعلية بأسلوب Reels S-Curve لـ 3 مجالات و 11 وحدة رسمية.
// متناسقة بالكامل مع نظام التصميم الأساسي (الوضع النهاري والليلي) بدون أي أزرار تجريبية.

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CHEMIN,
  DOMAINES,
  UNITE_PAR_ID,
  cleItem,
  uniteDeItem,
  type ItemChemin,
} from '../data/programme';
import {
  MASARI_DOMAINES,
  calculerEtatNoeud,
  itemsUniteComplets,
} from '../data/masariReels';
import { itemFait, prochainItem } from '../utils/moteur';
import { nb } from '../utils/dates';
import { sonClic } from '../utils/son';
import type { Etat } from '../types';
import { IcoBoussole, IcoCarte, IcoOutils, IcoRecherche } from './Icones';
import UnitReelCard, { type SelectionNoeud } from './masari/UnitReelCard';
import LessonCardModal from './masari/LessonCardModal';

interface Props {
  etat: Etat;
  onOuvrirItem: (item: ItemChemin) => void;
  onVoirUnite: (uniteId: string) => void;
  onMarquerNoeudOr?: (cle: string) => void;
  onOuvrirMindmap: () => void;
  onOuvrirLaboCuriosite?: () => void;
  onOuvrirAteliersCartes?: () => void;
  onOuvrirRecherche?: () => void;
  onChangerUniteDepart?: (uniteId: string) => void;
  onOuvrirExamenDemain?: (uniteId: string) => void;
  uniteFocus?: string | null;
}

interface BurstEffect {
  id: number;
  x: number;
  y: number;
}

export default function Masari({
  etat,
  onOuvrirItem,
  onVoirUnite,
  onMarquerNoeudOr,
  onOuvrirMindmap,
  onOuvrirLaboCuriosite,
  onOuvrirAteliersCartes,
  onOuvrirRecherche,
  onChangerUniteDepart,
  onOuvrirExamenDemain,
  uniteFocus,
}: Props) {
  const faits = useMemo(() => CHEMIN.filter((i) => itemFait(etat, i)).length, [etat]);
  const pourcent = Math.round((faits / Math.max(CHEMIN.length, 1)) * 100);
  const totalOr = useMemo(
    () => CHEMIN.filter((i) => itemFait(etat, i) && Boolean(etat.noeudsOr?.[cleItem(i)])).length,
    [etat],
  );

  const suivant = useMemo(() => prochainItem(etat), [etat]);
  const uniteRec = suivant ? uniteDeItem(suivant) : null;
  const uniteRecId = uniteRec?.id ?? 'u1';
  const cleSuivant = suivant ? cleItem(suivant) : null;

  const [domaineId, setDomaineId] = useState<'d1' | 'd2' | 'd3'>(
    (uniteRec?.domaineId as 'd1' | 'd2' | 'd3') ?? 'd1',
  );
  const [activeUnitIdx, setActiveUnitIdx] = useState<number>(() => {
    const d = DOMAINES.find((x) => x.id === (uniteRec?.domaineId ?? 'd1')) ?? DOMAINES[0];
    const idx = d.unites.indexOf(uniteRecId);
    return idx >= 0 ? idx : 0;
  });

  const [selection, setSelection] = useState<SelectionNoeud | null>(null);
  const [popNodeCle, setPopNodeCle] = useState<string | null>(null);
  const [cheeringUniteId, setCheeringUniteId] = useState<string | null>(null);
  const [mascotOverrides, setMascotOverrides] = useState<Record<string, string>>({});
  const [burst, setBurst] = useState<BurstEffect | null>(null);

  const cardRefs = useRef<Record<string, HTMLElement | null>>({});

  const domaine = DOMAINES.find((d) => d.id === domaineId) ?? DOMAINES[0];
  const domaineMeta = MASARI_DOMAINES[domaineId];

  // Track visible unit card cleanly with IntersectionObserver for the left indicator rail
  useEffect(() => {
    const unitIds = domaine.unites;
    if (typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        let bestIdx = -1;
        let bestRatio = 0;
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio >= bestRatio) {
            const uid = entry.target.getAttribute('data-unit-id');
            const idx = uid ? unitIds.indexOf(uid) : -1;
            if (idx >= 0) {
              bestRatio = entry.intersectionRatio;
              bestIdx = idx;
            }
          }
        }
        if (bestIdx >= 0) {
          setActiveUnitIdx(bestIdx);
        }
      },
      { threshold: [0.25, 0.5, 0.75] },
    );

    for (const uid of unitIds) {
      const el = cardRefs.current[uid];
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [domaine.unites]);

  const scrollToUnit = useCallback(
    (idx: number) => {
      const uid = domaine.unites[idx];
      if (!uid) return;
      setActiveUnitIdx(idx);
      const el = cardRefs.current[uid];
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    },
    [domaine.unites],
  );

  // الانتقال التلقائي إلى وحدة محدّدة عند القدوم من «مستواي» أو «اليوم»
  useEffect(() => {
    if (!uniteFocus) return;
    const u = UNITE_PAR_ID[uniteFocus];
    if (!u) return;
    const domId = u.domaineId as 'd1' | 'd2' | 'd3';
    const d = DOMAINES.find((x) => x.id === domId);
    if (!d) return;
    const idx = d.unites.indexOf(uniteFocus);
    if (domId !== domaineId) {
      setDomaineId(domId);
    }
    if (idx >= 0) {
      setActiveUnitIdx(idx);
      const timer = window.setTimeout(() => {
        const el = cardRefs.current[uniteFocus];
        if (el && typeof el.scrollIntoView === 'function') {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 90);
      return () => window.clearTimeout(timer);
    }
  }, [uniteFocus, domaineId]);

  function choisirDomaine(id: 'd1' | 'd2' | 'd3') {
    if (id === domaineId) return;
    sonClic();
    setDomaineId(id);
    const d = DOMAINES.find((x) => x.id === id);
    if (!d) return;
    const recIdx = d.unites.indexOf(uniteRecId);
    setActiveUnitIdx(recIdx >= 0 ? recIdx : 0);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function allerDomaineSuivant() {
    const ordre: Array<'d1' | 'd2' | 'd3'> = ['d1', 'd2', 'd3'];
    const next = ordre[(ordre.indexOf(domaineId) + 1) % ordre.length];
    choisirDomaine(next);
  }

  function handleGagnerOr(cle: string, origin?: { x: number; y: number }) {
    onMarquerNoeudOr?.(cle);
    setPopNodeCle(cle);
    if (selection) {
      const uid = selection.uniteId;
      setCheeringUniteId(uid);
      setMascotOverrides((prev) => ({
        ...prev,
        [uid]: 'إتقان أسطوري للبكالوريا! تاج ذهبي مستحق 👑',
      }));
      window.setTimeout(() => setCheeringUniteId(null), 700);
    }
    const cx = origin?.x ?? window.innerWidth / 2;
    const cy = origin?.y ?? window.innerHeight / 2;
    const id = Date.now();
    setBurst({ id, x: cx, y: cy });
    window.setTimeout(() => {
      setPopNodeCle((cur) => (cur === cle ? null : cur));
      setBurst((cur) => (cur?.id === id ? null : cur));
    }, 1050);
  }

  // Compute unit completion summaries for the left jump rail
  const railMeta = useMemo(
    () =>
      domaine.unites.map((uid) => {
        const u = UNITE_PAR_ID[uid];
        const items = itemsUniteComplets(uid);
        const statuts = items.map((it) => calculerEtatNoeud(etat, it, null));
        const vivants = statuts.filter((s) => s.state !== 'dead').length;
        const dores = statuts.filter((s) => s.state === 'golden').length;
        return {
          uid,
          titre: u.titre,
          numero: u.numero,
          toutVivant: vivants === items.length && items.length > 0,
          toutOr: dores === items.length && items.length > 0,
        };
      }),
    [domaine.unites, etat],
  );

  return (
    <div dir="rtl" className="mx-auto max-w-4xl overflow-x-clip px-3 pb-28 pt-4 sm:px-5 lg:pb-12">
      {/* ترويسة منظّمة من الأهمّ (العنوان + وحدتك الحالية + المجالات) إلى التقدّم الهادئ */}
      <header className="mb-4 rounded-3xl border border-line bg-paper p-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="oeil">
              3 مجالات · 11 وحدة رسمية
              {totalOr > 0 ? ` · ${nb(totalOr)} إتقان ذهبي` : ''}
            </p>
            <h1 className="titre-1 mt-0.5">الوحدات</h1>
          </div>

          <div className="flex items-center gap-2">
            {onOuvrirRecherche && (
              <button type="button" className="btn-mini min-h-11" onClick={onOuvrirRecherche}>
                <span className="block h-4 w-4 text-forest" aria-hidden="true">
                  <IcoRecherche />
                </span>
                <span>بحث</span>
              </button>
            )}
            <button type="button" className="btn-mini min-h-11" onClick={onOuvrirMindmap}>
              <span className="block h-4 w-4 text-forest" aria-hidden="true">
                <IcoCarte />
              </span>
              <span>الخريطة الذهنية</span>
            </button>
          </div>
        </div>

        {/* 1. وحدتي الحالية في الليسي — أولوية فورية مع انتقال سلس مباشرة نحو الوحدة */}
        {onChangerUniteDepart && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-line bg-bg px-3 py-2 text-xs">
            <label htmlFor="masari-unit-jump" className="font-extrabold text-ink-soft">
              وحدتي الحالية في الليسي:
            </label>
            <select
              id="masari-unit-jump"
              value={etat.onboarding?.uniteDepart ?? uniteRecId}
              onChange={(e) => {
                const uid = e.target.value;
                onChangerUniteDepart(uid);
                const u = UNITE_PAR_ID[uid];
                if (u) {
                  setDomaineId(u.domaineId as 'd1' | 'd2' | 'd3');
                  const d = DOMAINES.find((x) => x.id === u.domaineId);
                  const idx = d ? d.unites.indexOf(uid) : 0;
                  setActiveUnitIdx(idx >= 0 ? idx : 0);
                  window.setTimeout(() => {
                    cardRefs.current[uid]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }, 60);
                }
              }}
              className="min-h-[38px] w-full max-w-full min-w-0 rounded-xl border border-line bg-paper px-2.5 py-1.5 text-xs font-extrabold text-forest sm:w-auto"
            >
              {DOMAINES.flatMap((d) =>
                d.unites.map((uid) => {
                  const u = UNITE_PAR_ID[uid];
                  return (
                    <option key={uid} value={uid}>
                      الوحدة {nb(u.numero)} · {u.titre}
                    </option>
                  );
                }),
              )}
            </select>
          </div>
        )}

        {/* 2. مبدّل المجالات الثلاثة */}
        <div
          role="tablist"
          aria-label="مجالات البرنامج الرسمي"
          className="mt-3 grid grid-cols-3 gap-2"
        >
          {DOMAINES.map((d) => {
            const dKey = d.id as 'd1' | 'd2' | 'd3';
            const meta = MASARI_DOMAINES[dKey];
            const actif = dKey === domaineId;
            const faitesDom = d.unites.filter((uid) =>
              itemFait(etat, { type: 'jalon', uniteId: uid }),
            ).length;

            return (
              <button
                key={d.id}
                type="button"
                role="tab"
                aria-selected={actif}
                onClick={() => choisirDomaine(dKey)}
                className={`min-h-13 rounded-2xl border px-2.5 py-2 text-right transition-all ${
                  actif
                    ? 'border-forest-deep bg-[image:var(--gradient-primary)] text-on-primary shadow-[0_3px_0_var(--color-forest-deep)]'
                    : 'border-line bg-bg text-ink hover:border-forest/45'
                }`}
              >
                <span
                  className={`block text-[10.5px] font-bold ${
                    actif ? 'text-on-primary/80' : 'text-mute'
                  }`}
                >
                  {meta.sousTitre}
                </span>
                <span className="mt-0.5 flex items-baseline justify-between gap-1">
                  <span className="truncate text-xs font-black sm:text-sm">{meta.court}</span>
                  <span
                    className={`tnum text-[11px] font-extrabold ${
                      actif ? 'text-on-primary/90' : 'text-forest'
                    }`}
                  >
                    {nb(faitesDom)}/{nb(d.unites.length)}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        {/* 3. شريط التقدّم الهادئ في أسفل الترويسة */}
        <div className="mt-3 border-t border-line/70 pt-2.5">
          <div className="mb-1 flex items-center justify-between gap-2 text-xs">
            <span className="font-bold text-mute">تقدّمك العام في البرنامج</span>
            <span className="tnum font-extrabold text-forest">{nb(pourcent)}%</span>
          </div>
          <div
            className="jauge h-2"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={CHEMIN.length}
            aria-valuenow={faits}
            aria-label="تقدّمي الكلّي في الوحدات"
          >
            <div
              className="jauge__r"
              style={{ width: `${Math.max(faits > 0 ? 4 : 0, pourcent)}%` }}
            />
          </div>
        </div>
      </header>

      {/* أدوات الفهم العميق للوحدات (مختبر الفضول 22 تجربة + 30 خريطة ذهنية تفاعلية) */}
      {(onOuvrirLaboCuriosite || onOuvrirAteliersCartes) && (
        <section
          aria-label="أدوات الفهم التجريبي والبصري للوحدات"
          data-testid="masari-outils-conceptuels"
          className="mb-4 grid grid-cols-2 gap-2.5"
        >
          {onOuvrirLaboCuriosite && (
            <button
              type="button"
              data-testid="btn-masari-labo-curiosite"
              onClick={() => {
                sonClic();
                onOuvrirLaboCuriosite();
              }}
              className="carte group flex min-h-[64px] items-center gap-2.5 p-3 text-right transition hover:border-forest hover:bg-sage-soft/25"
            >
              <span
                className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-line bg-sage-soft text-forest transition group-hover:bg-forest group-hover:text-paper"
                aria-hidden="true"
              >
                <span className="block h-4.5 w-4.5">
                  <IcoBoussole />
                </span>
              </span>
              <div className="min-w-0">
                <p className="font-naskh truncate text-xs font-black text-ink sm:text-sm">
                  مختبر الفضول
                </p>
                <p className="truncate text-[11px] font-bold text-mute">22 تجربة · 11 وحدة</p>
              </div>
            </button>
          )}
          {onOuvrirAteliersCartes && (
            <button
              type="button"
              data-testid="btn-masari-cartes-30"
              onClick={() => {
                sonClic();
                onOuvrirAteliersCartes();
              }}
              className="carte group flex min-h-[64px] items-center gap-2.5 p-3 text-right transition hover:border-forest hover:bg-sage-soft/25"
            >
              <span
                className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-line bg-sage-soft text-forest transition group-hover:bg-forest group-hover:text-paper"
                aria-hidden="true"
              >
                <span className="block h-4.5 w-4.5">
                  <IcoOutils />
                </span>
              </span>
              <div className="min-w-0">
                <p className="font-naskh truncate text-xs font-black text-ink sm:text-sm">
                  الخرائط الذهنية
                </p>
                <p className="truncate text-[11px] font-bold text-mute">30 خريطة تفاعلية</p>
              </div>
            </button>
          )}
        </section>
      )}

      {/* Active Domain Title */}
      <div className="mb-3 flex items-center justify-between gap-2 px-1">
        <h2 className="text-base font-black text-ink sm:text-lg">{domaine.titre}</h2>
        <span className="tnum whitespace-nowrap text-xs font-bold text-mute">
          {nb(domaine.unites.length)} وحدات · اضغط أي محطة للتفاصيل
        </span>
      </div>

      {/* Main Reels Feed + Sticky Left Unit-Jump Indicator Rail */}
      <div className="relative flex items-start gap-2.5 sm:gap-4">
        <div className="min-w-0 flex-1 space-y-5">
          {domaine.unites.map((uniteId, uIdx) => {
            const isLast = uIdx === domaine.unites.length - 1;
            const nextUid = !isLast ? domaine.unites[uIdx + 1] : null;
            const nextTitle = nextUid ? UNITE_PAR_ID[nextUid]?.titre : undefined;

            return (
              <UnitReelCard
                key={uniteId}
                uniteId={uniteId}
                domaineMeta={domaineMeta}
                etat={etat}
                cleSuivantGlobal={cleSuivant}
                estDerniereUnite={isLast}
                titreUniteSuivante={nextTitle}
                popNodeCle={popNodeCle}
                mascotMessageOverride={mascotOverrides[uniteId] ?? null}
                cheering={cheeringUniteId === uniteId}
                onSelectNoeud={(sel) => setSelection(sel)}
                onAllerUniteSuivante={() => scrollToUnit(uIdx + 1)}
                onAllerDomaineSuivant={allerDomaineSuivant}
                onOuvrirExamenDemain={onOuvrirExamenDemain}
                cardRef={(el) => {
                  cardRefs.current[uniteId] = el;
                }}
              />
            );
          })}
        </div>

        {/* Sticky Vertical Unit-Jump Indicator Rail (left edge in RTL) */}
        <aside
          aria-label="التنقّل السريع بين وحدات المجال"
          className="sticky top-24 z-30 flex flex-none flex-col items-center gap-2 rounded-full border border-line bg-paper px-1.5 py-2.5 shadow-sm"
        >
          {railMeta.map((u, idx) => {
            const isActive = idx === activeUnitIdx;
            return (
              <button
                key={u.uid}
                type="button"
                onClick={() => {
                  sonClic();
                  scrollToUnit(idx);
                }}
                title={`الوحدة ${nb(u.numero)}: ${u.titre}`}
                aria-label={`الانتقال إلى الوحدة ${nb(u.numero)}: ${u.titre}`}
                aria-current={isActive ? 'step' : undefined}
                className={`masari-rail-dot ${isActive ? 'is-active' : ''} ${
                  u.toutOr ? 'is-golden' : u.toutVivant ? 'is-alive' : ''
                }`}
              />
            );
          })}
        </aside>
      </div>

      {/* Golden Mastery Particle Burst + Floating XP */}
      {burst && (
        <div className="pointer-events-none fixed inset-0 z-[120]" aria-hidden="true">
          {Array.from({ length: 10 }).map((_, i) => {
            const angle = (Math.PI * 2 * i) / 10;
            const dist = 54 + (i % 3) * 16;
            const tx = Math.round(Math.cos(angle) * dist);
            const ty = Math.round(Math.sin(angle) * dist - 14);
            const colors = ['#fff099', '#e8ae29', '#4e9c2e', '#f5c65c'];
            return (
              <span
                key={i}
                className="masari-burst-particle"
                style={
                  {
                    left: `${burst.x}px`,
                    top: `${burst.y}px`,
                    '--tx': `${tx}px`,
                    '--ty': `${ty}px`,
                    '--rot': `${(i - 5) * 28}deg`,
                  } as React.CSSProperties
                }
              >
                <svg width="16" height="16" viewBox="0 0 20 20">
                  <path
                    d="M10 1 L12.6 7.4 L19 10 L12.6 12.6 L10 19 L7.4 12.6 L1 10 L7.4 7.4 Z"
                    fill={colors[i % colors.length]}
                  />
                </svg>
              </span>
            );
          })}
          <span
            className="masari-xp-popup border-2 border-gold bg-honey-soft text-honey-ink"
            style={{ left: `${burst.x}px`, top: `${burst.y - 18}px` }}
          >
            +100 XP BAC 🏆
          </span>
        </div>
      )}

      {/* Lesson Card & Golden BAC Challenge Modal */}
      {selection && (
        <LessonCardModal
          item={selection.item}
          uniteId={selection.uniteId}
          cle={selection.statut.cle}
          state={selection.statut.state}
          enCours={selection.statut.enCours}
          progression={selection.item.type === 'lecon' ? etat.progression[selection.item.id] : undefined}
          onFermer={() => setSelection(null)}
          onOuvrirLecon={onOuvrirItem}
          onOuvrirJalon={onVoirUnite}
          onGagnerOr={handleGagnerOr}
        />
      )}
    </div>
  );
}
