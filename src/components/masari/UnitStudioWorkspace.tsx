// صفحة الوحدة المخصّصة — تجمع المسار التفاعلي المنحني (S-Curve) والمجسّم ثلاثي الأبعاد
// المستيقظ تدريجيًا بالألوان مع كل درس مُنجَز (UnitReelCard + UnitArt3D + LessonNodeSvg)
// إلى جانب الملخّصات الصوتية، التصوّر العلمي، وتمارين الوحدة والباك في صفحة مستقلّة لكل وحدة.

import { useEffect, useMemo, useState } from 'react';
import { useAudioGlobalOptional } from '../../context/AudioGlobalContext';
import type { PisteAudioLecon } from '../../data/audioLecons';
import {
  MASARI_DOMAINES,
  itemsUniteComplets,
} from '../../data/masariReels';
import {
  DOMAINES,
  UNITE_PAR_ID,
  cleItem,
  titreLecon,
  type ItemChemin,
} from '../../data/programme';
import { ICONES_STUDIO } from '../../data/studioAssets';
import { SUJETS_OFFICIELS } from '../../data/sujetsOfficiels';
import type { Etat } from '../../types';
import { chargerAudioLecons, lireAudioLeconsCache } from '../../utils/audioLeconsChargeur';
import { urlAudioLecon } from '../../utils/audioUrl';
import { nb } from '../../utils/dates';
import { itemFait, prochaineAction } from '../../utils/moteur';
import {
  demanderPassBac,
  estAudioUniteGratuit,
} from '../../utils/passBac';
import { sonClic } from '../../utils/son';
import { BdiLtr } from '../BdiLtr';
import LessonCardModal from './LessonCardModal';
import UnitReelCard, { type SelectionNoeud } from './UnitReelCard';

interface Props {
  uniteId: string;
  etat: Etat;
  passActif: boolean;
  onRetour: () => void;
  onSelectionnerUnite?: (uniteId: string) => void;
  onOuvrirItem: (item: ItemChemin) => void;
  onVoirUnite: (uniteId: string) => void;
  onMarquerNoeudOr?: (cle: string) => void;
  onOuvrirMindmap: () => void;
  onOuvrirLaboCuriosite?: () => void;
  onOuvrirAteliersCartes?: () => void;
  onOuvrirExamenDemain?: (uniteId: string) => void;
  onOuvrirSujetBacCible?: (sujetId: string, exoNum: 1 | 2 | 3) => void;
}

function formaterDureeAudio(sec?: number): string {
  if (!sec || !Number.isFinite(sec)) return '1 د';
  const mins = Math.max(1, Math.round(sec / 60));
  return `${nb(mins)} د`;
}

export default function UnitStudioWorkspace({
  uniteId,
  etat,
  passActif,
  onRetour,
  onSelectionnerUnite,
  onOuvrirItem,
  onVoirUnite,
  onMarquerNoeudOr,
  onOuvrirMindmap,
  onOuvrirLaboCuriosite,
  onOuvrirAteliersCartes,
  onOuvrirExamenDemain,
  onOuvrirSujetBacCible,
}: Props) {
  const unite = UNITE_PAR_ID[uniteId];
  const domaine = DOMAINES.find((d) => d.id === unite?.domaineId);
  const domaineMeta =
    MASARI_DOMAINES[(unite?.domaineId as 'd1' | 'd2' | 'd3') ?? 'd1'] ?? MASARI_DOMAINES.d1;

  const audioGlobal = useAudioGlobalOptional();
  const [pistesAudio, setPistesAudio] = useState<PisteAudioLecon[]>(() => lireAudioLeconsCache() ?? []);
  const [selectionNoeud, setSelectionNoeud] = useState<SelectionNoeud | null>(null);
  const [popNodeCle, setPopNodeCle] = useState<string | null>(null);
  const [cheering, setCheering] = useState(false);
  const [mascotMessageOverride, setMascotMessageOverride] = useState<string | null>(null);
  const [audioOuvert, setAudioOuvert] = useState(false);

  // عند الانتقال إلى وحدة أخرى داخل نفس الصفحة نُغلق بطاقة المحطة المفتوحة
  useEffect(() => {
    setSelectionNoeud(null);
    setPopNodeCle(null);
    setMascotMessageOverride(null);
    setAudioOuvert(false);
  }, [uniteId]);

  useEffect(() => {
    let actif = true;
    if (pistesAudio.length > 0) return;
    void chargerAudioLecons()
      .then((liste) => {
        if (actif) setPistesAudio(liste);
      })
      .catch(() => {
        /* دون اتصال: تبقى الدروس متاحة دون خطأ */
      });
    return () => {
      actif = false;
    };
  }, [pistesAudio.length]);

  const pisteParLecon = useMemo(() => {
    const map = new Map<string, PisteAudioLecon>();
    for (const p of pistesAudio) {
      map.set(p.lessonId, p);
    }
    return map;
  }, [pistesAudio]);

  // تحديد الوحدة التالية والمجال التالي للانتقال السلس بين صفحات الوحدات
  const navigationUnite = useMemo(() => {
    if (!domaine || !unite) {
      return {
        estDerniereUnite: true,
        uniteSuivanteId: null as string | null,
        titreUniteSuivante: undefined as string | undefined,
        premierUniteDomaineSuivant: null as string | null,
      };
    }
    const idxDansDomaine = domaine.unites.indexOf(unite.id);
    const estDerniereUnite = idxDansDomaine < 0 || idxDansDomaine >= domaine.unites.length - 1;
    const uniteSuivanteId = !estDerniereUnite ? domaine.unites[idxDansDomaine + 1] : null;
    const titreUniteSuivante = uniteSuivanteId ? UNITE_PAR_ID[uniteSuivanteId]?.titre : undefined;
    const idxDomaine = DOMAINES.findIndex((d) => d.id === domaine.id);
    const domaineSuivant = idxDomaine >= 0 ? DOMAINES[idxDomaine + 1] : undefined;
    const premierUniteDomaineSuivant = domaineSuivant?.unites[0] ?? null;

    return {
      estDerniereUnite,
      uniteSuivanteId,
      titreUniteSuivante,
      premierUniteDomaineSuivant,
    };
  }, [domaine, unite]);

  // المحطة الموالية المقترحة عالميًا لتمييز شارة «ابدأ» على المسار
  const cleSuivantGlobal = useMemo(() => {
    const act = prochaineAction(etat);
    if (act.type === 'reprise' || act.type === 'nouvelle') {
      return cleItem(act.item);
    }
    return null;
  }, [etat]);

  // تمارين البكالوريا الرسمية المطابقة لهذه الوحدة
  const exercicesBacUnite = useMemo(() => {
    const res: {
      sujetId: string;
      annee: number;
      numeroSujet: 1 | 2;
      exoNum: 1 | 2 | 3;
      bareme: number;
      theme: string;
    }[] = [];
    for (const s of SUJETS_OFFICIELS) {
      for (const e of s.exercices) {
        if (e.unites.includes(uniteId)) {
          res.push({
            sujetId: s.id,
            annee: s.annee,
            numeroSujet: s.numero,
            exoNum: e.numero,
            bareme: e.bareme,
            theme: e.theme,
          });
        }
      }
    }
    return res.slice(0, 6);
  }, [uniteId]);

  if (!unite) return null;

  const itemsComplets = itemsUniteComplets(unite.id);
  const leconsTerminees = unite.lessonIds.filter((lid) =>
    itemFait(etat, { type: 'lecon', id: lid }),
  ).length;
  const stationsFaites = itemsComplets.filter((it) => itemFait(etat, it)).length;
  const jalonFait = itemFait(etat, { type: 'jalon', uniteId: unite.id });
  const audioAutorise = passActif || estAudioUniteGratuit(unite.id);

  function lancerAudioLecon(lessonId: string, titre: string) {
    if (!audioAutorise) {
      demanderPassBac('programme');
      return;
    }
    const piste = pisteParLecon.get(lessonId);
    const url = piste ? urlAudioLecon(piste.fichier) : null;
    if (!piste || !url || !audioGlobal) {
      onOuvrirItem({ type: 'lecon', id: lessonId });
      return;
    }
    sonClic();
    audioGlobal.chargerEtLire({
      id: `lecon-${piste.lessonId}`,
      url,
      titreAr: piste.titreAr || titre,
      sousTitreAr: `الوحدة ${nb(unite.numero)} · ${unite.titre}`,
      dureeEstimee: piste.dureeSecondes,
      texteFallbackAr: piste.texteAr,
    });
  }

  function handleGagnerOr(cle: string) {
    onMarquerNoeudOr?.(cle);
    setPopNodeCle(cle);
    setCheering(true);
    setMascotMessageOverride('رائع! توّجت المحطة بالذهب وزادت ألوان الوحدة إشراقًا!');
    window.setTimeout(() => {
      setPopNodeCle(null);
      setCheering(false);
    }, 1200);
  }

  return (
    <div
      data-testid="unit-studio-workspace"
      data-unit-page={unite.id}
      className="studio-page studio-enter space-y-5"
      style={{ '--studio-stagger': 0 } as React.CSSProperties}
    >
      {/* شريط العودة العلوي النظيف لصفحة الوحدة */}
      <header className="studio-card flex items-center justify-between gap-2.5 px-3.5 py-2.5 sm:px-5 sm:py-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <button
            type="button"
            data-testid="btn-unit-studio-back"
            onClick={() => {
              sonClic();
              onRetour();
            }}
            className="studio-btn-quiet shrink-0 px-3 py-1.5 text-xs"
          >
            <span aria-hidden="true">→</span>
            <span>كل الوحدات</span>
          </button>

          {domaine && (
            <span className="hidden truncate text-xs font-bold text-[var(--studio-ink-muted)] sm:inline">
              {domaine.titre}
            </span>
          )}
        </div>

        <span className="tnum inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] px-2.5 py-1 text-xs font-extrabold text-[var(--studio-ink)]">
          <BdiLtr className="inline-block whitespace-nowrap">
            {nb(leconsTerminees)} / {nb(unite.lessonIds.length)}
          </BdiLtr>
          <span>درس</span>
        </span>
      </header>

      {/* الخريطة التفاعلية الخاصة بهذه الوحدة فقط: المجسّم الطافي المستيقظ بالألوان + أزرار ADN/الورقة/الأرض */}
      <UnitReelCard
        uniteId={unite.id}
        domaineMeta={domaineMeta}
        etat={etat}
        cleSuivantGlobal={cleSuivantGlobal}
        estDerniereUnite={navigationUnite.estDerniereUnite}
        titreUniteSuivante={navigationUnite.titreUniteSuivante}
        popNodeCle={popNodeCle}
        mascotMessageOverride={mascotMessageOverride}
        cheering={cheering}
        passActif={passActif}
        onSelectNoeud={(sel) => setSelectionNoeud(sel)}
        onOuvrirExamenDemain={onOuvrirExamenDemain}
        onAllerUniteSuivante={() => {
          if (navigationUnite.uniteSuivanteId && onSelectionnerUnite) {
            onSelectionnerUnite(navigationUnite.uniteSuivanteId);
          }
        }}
        onAllerDomaineSuivant={() => {
          if (navigationUnite.premierUniteDomaineSuivant && onSelectionnerUnite) {
            onSelectionnerUnite(navigationUnite.premierUniteDomaineSuivant);
          } else {
            onRetour();
          }
        }}
      />

      {/* شرح لطيف لحالة إحياء المجسّم */}
      <p className="px-1 text-center text-[11.5px] font-semibold text-[var(--studio-ink-muted)]">
        {stationsFaites === 0
          ? 'اضغط على أي محطة في المسار لبدء الدرس — كل درس تُكمله يُلوّن مجسّم الوحدة أكثر.'
          : stationsFaites >= itemsComplets.length
            ? 'أحييت جميع محطات هذه الوحدة بالألوان الكاملة — خُض تحدي الباك السريع للتتويج الذهبي.'
            : `أحييت ${nb(stationsFaites)} من ${nb(itemsComplets.length)} محطات — أكمل بقية الدروس لتلوين المجسّم بالكامل.`}
      </p>

      {/* الملخّصات الصوتية للدروس (درج نظيف بلمسة واحدة للتشغيل في المشغّل السفلي) */}
      <section aria-label="الملخّصات الصوتية لدروس الوحدة" className="studio-card overflow-hidden">
        <button
          type="button"
          aria-expanded={audioOuvert}
          data-testid="unit-audio-accordion-btn"
          onClick={() => {
            sonClic();
            setAudioOuvert((v) => !v);
          }}
          className="flex min-h-[58px] w-full items-center justify-between gap-3 px-4 py-3 text-right transition hover:bg-[var(--studio-surface-muted)]/60 sm:px-5"
        >
          <div className="flex min-w-0 items-center gap-3">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-emerald-soft)] p-1.5">
              <img
                src={ICONES_STUDIO.audio}
                alt=""
                aria-hidden="true"
                width={26}
                height={26}
                decoding="async"
                className="h-full w-full object-contain"
              />
            </div>
            <div className="min-w-0">
              <h2 className="font-naskh text-sm font-black text-[var(--studio-ink)] sm:text-base">
                الملخّصات الصوتية للوحدة
              </h2>
              <p className="text-[11px] font-medium text-[var(--studio-ink-muted)]">
                استمع لملخّص أي درس من دروس الوحدة ({nb(unite.lessonIds.length)} ملخّصات صوتية)
              </p>
            </div>
          </div>

          <span
            className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-[var(--studio-ink-muted)]"
            aria-hidden="true"
          >
            <span className="studio-chevron" data-open={audioOuvert ? 'true' : 'false'} />
          </span>
        </button>

        <div
          className="studio-accordion"
          data-open={audioOuvert ? 'true' : 'false'}
          aria-hidden={!audioOuvert}
        >
          <div className="studio-accordion-inner">
            <ol className="divide-y divide-[var(--studio-border)] border-t border-[var(--studio-border)]">
              {unite.lessonIds.map((lessonId, index) => {
                const titre = titreLecon(lessonId);
                const piste = pisteParLecon.get(lessonId);
                const enLecture =
                  Boolean(audioGlobal?.enLecture) &&
                  audioGlobal?.piste?.id === `lecon-${lessonId}`;

                return (
                  <li
                    key={lessonId}
                    className="flex items-center justify-between gap-2.5 px-4 py-2.5 transition hover:bg-[var(--studio-surface-muted)]/55 sm:px-5"
                  >
                    <button
                      type="button"
                      onClick={() => lancerAudioLecon(lessonId, titre)}
                      className="flex min-w-0 flex-1 items-center gap-3 text-right"
                    >
                      <span className="tnum grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] text-[11px] font-black text-[var(--studio-ink-muted)]">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <span className="min-w-0 flex-1 truncate text-xs font-extrabold text-[var(--studio-ink)] sm:text-sm">
                        {titre}
                      </span>
                    </button>

                    <button
                      type="button"
                      data-testid={`unit-lesson-audio-${lessonId}`}
                      aria-label={`استماع لملخّص ${titre}`}
                      onClick={() => lancerAudioLecon(lessonId, titre)}
                      className={`inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-xl border px-2.5 py-1 text-[11px] font-extrabold transition active:scale-[0.97] ${
                        enLecture
                          ? 'border-emerald-500/50 bg-[var(--studio-emerald-soft)] text-[var(--studio-emerald)]'
                          : 'border-[var(--studio-border)] bg-[var(--studio-surface-muted)] text-[var(--studio-ink-muted)] hover:border-[var(--studio-border-strong)] hover:text-[var(--studio-ink)]'
                      }`}
                    >
                      <img
                        src={ICONES_STUDIO.audio}
                        alt=""
                        aria-hidden="true"
                        width={15}
                        height={15}
                        decoding="async"
                        className="h-3.5 w-3.5 shrink-0 object-contain"
                      />
                      <span className="tnum">
                        {enLecture ? 'قيد التشغيل' : formaterDureeAudio(piste?.dureeSecondes)}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </section>

      {/* التصوّر العلمي (لوحان علميان متقابلان) */}
      <section aria-label="التصوّر العلمي للوحدة" className="grid grid-cols-2 gap-3">
        <button
          type="button"
          data-testid="unit-studio-labs"
          onClick={() => {
            sonClic();
            if (onOuvrirLaboCuriosite) onOuvrirLaboCuriosite();
            else onVoirUnite(unite.id);
          }}
          className="studio-science-plate flex flex-col items-start gap-2.5 p-4 text-right"
        >
          <div className="grid h-11 w-11 place-items-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-emerald-soft)] p-2">
            <img
              src={ICONES_STUDIO.labFlask}
              alt=""
              aria-hidden="true"
              width={32}
              height={32}
              decoding="async"
              className="h-full w-full object-contain"
            />
          </div>
          <div>
            <h3 className="font-naskh text-sm font-black text-[var(--studio-ink)] sm:text-[15px]">
              تجارب تفاعلية
            </h3>
            <p className="mt-0.5 text-[11px] font-medium leading-relaxed text-[var(--studio-ink-muted)]">
              محاكاة الظواهر المخبرية
            </p>
          </div>
        </button>

        <button
          type="button"
          data-testid="unit-studio-mindmap"
          onClick={() => {
            sonClic();
            if (onOuvrirAteliersCartes) onOuvrirAteliersCartes();
            else onOuvrirMindmap();
          }}
          className="studio-science-plate flex flex-col items-start gap-2.5 p-4 text-right"
        >
          <div className="grid h-11 w-11 place-items-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-emerald-soft)] p-2">
            <img
              src={ICONES_STUDIO.mindmap}
              alt=""
              aria-hidden="true"
              width={32}
              height={32}
              decoding="async"
              className="h-full w-full object-contain"
            />
          </div>
          <div>
            <h3 className="font-naskh text-sm font-black text-[var(--studio-ink)] sm:text-[15px]">
              خرائط الفهم
            </h3>
            <p className="mt-0.5 text-[11px] font-medium leading-relaxed text-[var(--studio-ink-muted)]">
              مخطّطات الروابط العلمية
            </p>
          </div>
        </button>
      </section>

      {/* تطبيقات الوحدة (تمارين الوحدة + تمارين الباك الرسمية المطابقة) */}
      <section aria-label="تطبيقات الوحدة" className="studio-card overflow-hidden">
        <div className="flex items-center justify-between border-b border-[var(--studio-border)] px-4 py-3 sm:px-5">
          <h2 className="font-naskh text-sm font-black text-[var(--studio-ink)] sm:text-base">
            تطبيقات وتمارين الباك لهذه الوحدة
          </h2>
          {onOuvrirExamenDemain && (
            <button
              type="button"
              onClick={() => onOuvrirExamenDemain(unite.id)}
              className="text-xs font-extrabold text-[var(--studio-brass)] hover:underline"
            >
              خطة إنقاذ الفرض ←
            </button>
          )}
        </div>

        <div className="divide-y divide-[var(--studio-border)]">
          <button
            type="button"
            data-testid="unit-studio-drills"
            onClick={() => {
              sonClic();
              onVoirUnite(unite.id);
            }}
            className="flex min-h-[58px] w-full items-center justify-between gap-3 px-4 py-3 text-right transition hover:bg-[var(--studio-surface-muted)]/60 sm:px-5"
          >
            <div className="min-w-0">
              <p className="text-sm font-black text-[var(--studio-ink)]">تمارين الوحدة والحوصلة</p>
              <p className="mt-0.5 text-xs font-medium text-[var(--studio-ink-muted)]">
                {jalonFait
                  ? 'أنجزت حوصلة الوحدة — يمكنك الإعادة لتثبيت الفخاخ'
                  : 'تطبيق مباشر على مفاهيم الوحدة قبل الانتقال للباك'}
              </p>
            </div>
            <span className="flex shrink-0 items-center gap-2 text-xs font-extrabold text-[var(--studio-emerald)]">
              <span>{jalonFait ? 'مراجعة' : 'ابدأ'}</span>
              <span className="studio-chevron-inline" aria-hidden="true" />
            </span>
          </button>

          {exercicesBacUnite.length > 0 && (
            <div className="p-4 sm:p-5">
              <div className="mb-2.5 flex items-center justify-between">
                <p className="text-xs font-extrabold text-[var(--studio-ink-muted)]">
                  تمارين البكالوريا الرسمية المرتبطة بالوحدة
                </p>
                <span className="tnum text-[11px] font-bold text-[var(--studio-ink-muted)]">
                  {nb(exercicesBacUnite.length)} تمارين
                </span>
              </div>

              <div className="space-y-2">
                {exercicesBacUnite.map((ex) => (
                  <button
                    key={`${ex.sujetId}-${ex.exoNum}`}
                    type="button"
                    onClick={() => {
                      sonClic();
                      onOuvrirSujetBacCible?.(ex.sujetId, ex.exoNum);
                    }}
                    className="flex min-h-[52px] w-full items-center justify-between gap-3 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/55 px-3.5 py-2.5 text-right transition hover:border-[var(--studio-border-strong)] active:scale-[0.985]"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="tnum text-xs font-black text-[var(--studio-ink)]">
                          باك {nb(ex.annee)} · الموضوع {nb(ex.numeroSujet)} · التمرين {nb(ex.exoNum)}
                        </span>
                        <span className="studio-brass-tag tnum px-1.5 py-0.5 text-[10px]">
                          {nb(ex.bareme)} ن
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-xs font-medium text-[var(--studio-ink-muted)]">
                        {ex.theme}
                      </p>
                    </div>
                    <span className="studio-chevron-inline shrink-0 text-[var(--studio-ink-muted)]" aria-hidden="true" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* بطاقة تفاصيل المحطة وتحدي التاج الذهبي عند النقر على أي زرّ ADN / ورقة / أرض */}
      {selectionNoeud && (
        <LessonCardModal
          item={selectionNoeud.item}
          uniteId={selectionNoeud.uniteId}
          state={selectionNoeud.statut.state}
          enCours={selectionNoeud.statut.enCours}
          cle={selectionNoeud.statut.cle}
          progression={
            selectionNoeud.item.type === 'lecon'
              ? etat.progression[selectionNoeud.item.id]
              : undefined
          }
          onFermer={() => setSelectionNoeud(null)}
          onOuvrirLecon={(it) => onOuvrirItem(it)}
          onOuvrirJalon={(uid) => onOuvrirItem({ type: 'jalon', uniteId: uid })}
          onGagnerOr={handleGagnerOr}
        />
      )}
    </div>
  );
}
