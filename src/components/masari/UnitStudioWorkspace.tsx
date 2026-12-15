// صفحة الوحدة المخصّصة — تجمع المسار التفاعلي المنحني (S-Curve) والمجسّم ثلاثي الأبعاد
// المستيقظ تدريجيًا بالألوان مع كل درس مُنجَز (UnitReelCard + UnitArt3D + LessonNodeSvg)
// إلى جانب الملخّصات الصوتية، التصوّر العلمي، وتمارين الوحدة والباك في صفحة مستقلّة لكل وحدة.

import { useEffect, useMemo, useState } from 'react';
import { useAudioGlobalOptional } from '../../context/AudioGlobalContext';
import type { PisteAudioLecon } from '../../data/audioLecons';
import { obtenirStudioUnitePack } from '../../data/bac/uniteStudioData';
import { MASARI_DOMAINES } from '../../data/masariReels';
import {
  DOMAINES,
  UNITE_PAR_ID,
  cleItem,
  titreLecon,
  type ItemChemin,
} from '../../data/programme';
import { ICONES_STUDIO } from '../../data/studioAssets';
import type { Etat } from '../../types';
import { chargerAudioLecons, lireAudioLeconsCache } from '../../utils/audioLeconsChargeur';
import { urlAudioLecon } from '../../utils/audioUrl';
import { nb } from '../../utils/dates';
import {
  enregistrerErreurBoucle,
  type ErrorLogEntry,
} from '../../utils/errorLog';
import { itemFait, prochaineAction } from '../../utils/moteur';
import {
  demanderPassBac,
  estAudioUniteGratuit,
} from '../../utils/passBac';
import { sonClic, sonFaux, sonJuste } from '../../utils/son';
import { BdiLtr } from '../BdiLtr';
import LessonCardModal from './LessonCardModal';
import UnitReelCard, { type SelectionNoeud } from './UnitReelCard';

const CLE_SCORES_CONTROLE10 = 'kunz_unite_controle10_v1';

function chargerScoreControle10(uniteId: string): number | null {
  try {
    const brut = localStorage.getItem(CLE_SCORES_CONTROLE10);
    if (!brut) return null;
    const obj = JSON.parse(brut) as Record<string, number>;
    return typeof obj[uniteId] === 'number' ? obj[uniteId] : null;
  } catch {
    return null;
  }
}

function sauverScoreControle10(uniteId: string, score: number): void {
  try {
    const brut = localStorage.getItem(CLE_SCORES_CONTROLE10);
    const obj = brut ? (JSON.parse(brut) as Record<string, number>) : {};
    obj[uniteId] = score;
    localStorage.setItem(CLE_SCORES_CONTROLE10, JSON.stringify(obj));
  } catch {
    // تجاهل
  }
}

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
  estPrioritaire?: boolean;
  erreursBacUnite?: ErrorLogEntry[];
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
  estPrioritaire = false,
  erreursBacUnite = [],
}: Props) {
  const unite = UNITE_PAR_ID[uniteId];
  const domaine = DOMAINES.find((d) => d.id === unite?.domaineId);
  const domaineMeta =
    MASARI_DOMAINES[(unite?.domaineId as 'd1' | 'd2' | 'd3') ?? 'd1'] ?? MASARI_DOMAINES.d1;
  const studioPack = useMemo(() => obtenirStudioUnitePack(uniteId), [uniteId]);

  const audioGlobal = useAudioGlobalOptional();
  const [pistesAudio, setPistesAudio] = useState<PisteAudioLecon[]>(() => lireAudioLeconsCache() ?? []);
  const [selectionNoeud, setSelectionNoeud] = useState<SelectionNoeud | null>(null);
  const [popNodeCle, setPopNodeCle] = useState<string | null>(null);
  const [cheering, setCheering] = useState(false);
  const [mascotMessageOverride, setMascotMessageOverride] = useState<string | null>(null);
  const [audioOuvert, setAudioOuvert] = useState(false);

  // الكتلة 2: التثبيت النشط (أكمل بيانات الوثيقة / رتّب المراحل)
  const [ongletActifBloc2, setOngletActifBloc2] = useState<'schema' | 'ordre'>('schema');
  const [reponsesSchema, setReponsesSchema] = useState<Record<number, string>>({});
  const [ordreChoisi, setOrdreChoisi] = useState<number[]>([]);
  const [etatOrdre, setEtatOrdre] = useState<'idle' | 'ok' | 'erreur'>('idle');

  // الكتلة 4: اختبار جاهزية الفرض (/10)
  const [controleOuvert, setControleOuvert] = useState(false);
  const [reponsesControle, setReponsesControle] = useState<Record<string, number>>({});
  const [dernierScore10, setDernierScore10] = useState<number | null>(() =>
    chargerScoreControle10(uniteId),
  );

  // ترتيب ثابت مبعثر للمراحل الأربع خاص بكل وحدة
  const ordreMelangeBloc2 = useMemo(() => [2, 0, 3, 1], []);

  // إعادة ضبط حالة الاستوديو عند الانتقال لوحدة أخرى
  useEffect(() => {
    setSelectionNoeud(null);
    setPopNodeCle(null);
    setMascotMessageOverride(null);
    setAudioOuvert(false);
    setOngletActifBloc2('schema');
    setReponsesSchema({});
    setOrdreChoisi([]);
    setEtatOrdre('idle');
    setControleOuvert(false);
    setReponsesControle({});
    setDernierScore10(chargerScoreControle10(uniteId));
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

  if (!unite) return null;

  const leconsTerminees = unite.lessonIds.filter((lid) =>
    itemFait(etat, { type: 'lecon', id: lid }),
  ).length;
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

  function choisirEtiquetteSchema(numero: number, valeur: string, bonne: string, zoneIndice: string) {
    setReponsesSchema((prev) => ({ ...prev, [numero]: valeur }));
    if (valeur === bonne) {
      sonJuste();
    } else {
      sonFaux();
      enregistrerErreurBoucle({
        id: `unite-schema:${unite.id}:${numero}`,
        uniteId: unite.id,
        competence: 'documents',
        sourceType: 'unite',
        sourceId: `${unite.id}:schema:${numero}`,
        titre: `بيانات الوثيقة · ${unite.titre}`,
        detail: `${zoneIndice} ← اخترتَ «${valeur}» بدل «${bonne}».`,
        piege: `البيان الرقم ${nb(numero)} في مخطّط ${unite.titre} يوافق بالضبط: «${bonne}».`,
      });
    }
  }

  function basculerEtapeOrdre(idxReel: number) {
    if (etatOrdre === 'ok') return;
    setEtatOrdre('idle');
    setOrdreChoisi((prev) => {
      if (prev.includes(idxReel)) return prev.filter((x) => x !== idxReel);
      if (prev.length >= studioPack.ordreEtapes.length) return prev;
      return [...prev, idxReel];
    });
  }

  function verifierOrdreEtapes() {
    const bon =
      ordreChoisi.length === studioPack.ordreEtapes.length &&
      ordreChoisi.every((val, i) => val === i);
    if (bon) {
      setEtatOrdre('ok');
      sonJuste();
    } else {
      setEtatOrdre('erreur');
      sonFaux();
      enregistrerErreurBoucle({
        id: `unite-ordre:${unite.id}`,
        uniteId: unite.id,
        competence: 'demarche',
        sourceType: 'unite',
        sourceId: `${unite.id}:ordre`,
        titre: `تسلسل الآلية · ${unite.titre}`,
        detail: studioPack.ordreTitre,
        piege: `الترتيب الصحيح يبدأ بـ: «${studioPack.ordreEtapes[0]}» ثم «${studioPack.ordreEtapes[1]}».`,
      });
    }
  }

  function repondreQuestionControle(qId: string, idx: number, bonneIndex: number, type: 'cours' | 'document', enonce: string, piege: string) {
    if (reponsesControle[qId] !== undefined) return;
    const next = { ...reponsesControle, [qId]: idx };
    setReponsesControle(next);
    if (idx === bonneIndex) {
      sonJuste();
    } else {
      sonFaux();
      enregistrerErreurBoucle({
        id: `unite-ctrl10:${unite.id}:${qId}`,
        uniteId: unite.id,
        competence: type === 'cours' ? 'consigne' : 'documents',
        sourceType: 'unite',
        sourceId: qId,
        titre: `اختبار الفرض (/10) · ${unite.titre}`,
        detail: enonce,
        piege,
      });
    }

    if (studioPack.controle10.every((q) => next[q.id] !== undefined)) {
      const score = studioPack.controle10.reduce(
        (acc, q) => acc + (next[q.id] === q.bonneIndex ? q.bareme : 0),
        0,
      );
      setDernierScore10(score);
      sauverScoreControle10(unite.id, score);
    }
  }

  function ouvrirBacEnBoussole(sujetId: string, exoNum: 1 | 2 | 3) {
    sonClic();
    try {
      sessionStorage.setItem(
        'kunz_sujets_nav_v1',
        JSON.stringify({ sujetId, exoNum, exoActif: exoNum, modeAutonomie: 'boussole' }),
      );
    } catch {
      // تجاهل
    }
    onOuvrirSujetBacCible?.(sujetId, exoNum);
  }

  const schemaReussies = studioPack.schemaEtiquettes.filter(
    (e) => reponsesSchema[e.numero] === e.bonneEtiquette,
  ).length;
  const controleTermine = studioPack.controle10.every(
    (q) => reponsesControle[q.id] !== undefined,
  );
  const scoreControleActuel = studioPack.controle10.reduce(
    (acc, q) => acc + (reponsesControle[q.id] === q.bonneIndex ? q.bareme : 0),
    0,
  );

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

        <div className="flex items-center gap-2">
          {estPrioritaire && (
            <span className="studio-brass-tag px-2 py-0.5 text-[10px] font-black">
              الأولوية الآن
            </span>
          )}
          <span className="tnum inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] px-2.5 py-1 text-xs font-extrabold text-[var(--studio-ink)]">
            <BdiLtr className="inline-block whitespace-nowrap">
              {`${nb(leconsTerminees)}/${nb(unite.lessonIds.length)}`}
            </BdiLtr>
            <span>درس</span>
          </span>
        </div>
      </header>

      {/* تذكير سطر واحد عند وجود خطأ من موضوع باك مرتبط بهذه الوحدة */}
      {erreursBacUnite.length > 0 && (() => {
        const errBac = erreursBacUnite[0];
        const leconCibleId =
          unite.lessonIds.find((lid) => !itemFait(etat, { type: 'lecon', id: lid })) ??
          unite.lessonIds[0];
        const titreLeconCible = leconCibleId ? titreLecon(leconCibleId) : unite.titre;
        return (
          <div
            data-testid="unit-bac-error-reminder"
            className="studio-card flex flex-wrap items-center justify-between gap-2.5 border-rose-500/35 bg-rose-500/5 px-3.5 py-2.5 text-xs"
          >
            <p className="min-w-0 flex-1 truncate font-bold text-[var(--studio-ink)]">
              <span className="font-black text-rose-600 dark:text-rose-300">خطأ باك سابق: </span>
              <span>{errBac.titre} — راجع «{titreLeconCible}»</span>
            </p>
            {leconCibleId && (
              <button
                type="button"
                data-testid="btn-unit-bac-error-lesson"
                onClick={() => {
                  sonClic();
                  onOuvrirItem({ type: 'lecon', id: leconCibleId });
                }}
                className="studio-btn-quiet shrink-0 border-rose-500/35 px-3 py-1 text-[11px] font-black text-[var(--studio-ink)]"
              >
                افتح الدرس ←
              </button>
            )}
          </div>
        );
      })()}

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

      {/* ════════════════════════════════════════════════════════════════════ */}
      {/* الكتلة 1: الفهم السريع بلا حشو (آلية في 3 أزمنة + 3 فخاخ + الصوتيات) */}
      {/* ════════════════════════════════════════════════════════════════════ */}
      <section
        data-testid="unit-block-1-mecanisme"
        aria-label="فهم بلا حشو"
        className="studio-card space-y-4 p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="tnum grid h-6 w-6 place-items-center rounded-lg bg-[var(--studio-emerald)] text-[11px] font-black text-white">
              1
            </span>
            <h2 className="font-naskh text-sm font-black text-[var(--studio-ink)] sm:text-base">
              فهم بلا حشو · الآلية في 3 أزمنة
            </h2>
          </div>
          <span className="studio-brass-tag px-2 py-0.5 text-[10.5px]">ملخّص عملي</span>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <div className="rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/60 p-3">
            <p className="text-[10.5px] font-black text-[var(--studio-emerald)]">1) الشرط</p>
            <p className="mt-1 text-xs leading-relaxed text-[var(--studio-ink)]">
              {studioPack.mecanisme3Temps.condition}
            </p>
          </div>
          <div className="rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/60 p-3">
            <p className="text-[10.5px] font-black text-[var(--studio-emerald)]">2) الآلية</p>
            <p className="mt-1 text-xs leading-relaxed text-[var(--studio-ink)]">
              {studioPack.mecanisme3Temps.mecanisme}
            </p>
          </div>
          <div className="rounded-xl border border-emerald-500/30 bg-[var(--studio-emerald-soft)]/50 p-3">
            <p className="text-[10.5px] font-black text-[var(--studio-emerald)]">3) النتيجة</p>
            <p className="mt-1 text-xs font-bold leading-relaxed text-[var(--studio-ink)]">
              {studioPack.mecanisme3Temps.resultat}
            </p>
          </div>
        </div>

        {/* 3 فخاخ كلاسيكية متكررة في الفرض والباك */}
        <div className="rounded-xl border border-rose-500/25 bg-rose-500/5 p-3">
          <p className="text-[11px] font-black text-rose-700 dark:text-rose-300">
            3 فخاخ كلاسيكية تُضيّع النقاط في هذه الوحدة
          </p>
          <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[var(--studio-ink)]">
            {studioPack.pieges3.map((piege, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="tnum font-black text-rose-600 dark:text-rose-300">
                  {nb(idx + 1)}.
                </span>
                <span>{piege}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* الملخّصات الصوتية للدروس (درج نظيف مدمج في كتلة الفهم) */}
        <div className="overflow-hidden rounded-xl border border-[var(--studio-border)]">
          <button
            type="button"
            aria-expanded={audioOuvert}
            data-testid="unit-audio-accordion-btn"
            onClick={() => {
              sonClic();
              setAudioOuvert((v) => !v);
            }}
            className="flex min-h-[52px] w-full items-center justify-between gap-3 px-3.5 py-2.5 text-right transition hover:bg-[var(--studio-surface-muted)]/60"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-emerald-soft)] p-1.5">
                <img
                  src={ICONES_STUDIO.audio}
                  alt=""
                  aria-hidden="true"
                  width={22}
                  height={22}
                  decoding="async"
                  className="h-full w-full object-contain"
                />
              </div>
              <div className="min-w-0">
                <p className="font-naskh text-xs font-black text-[var(--studio-ink)] sm:text-sm">
                  الملخّصات الصوتية للوحدة ({nb(unite.lessonIds.length)})
                </p>
                <p className="text-[11px] font-medium text-[var(--studio-ink-muted)]">
                  استمع لملخّص أي درس في المشغّل السفلي
                </p>
              </div>
            </div>
            <span className="studio-chevron text-[var(--studio-ink-muted)]" data-open={audioOuvert ? 'true' : 'false'} aria-hidden="true" />
          </button>

          <div className="studio-accordion" data-open={audioOuvert ? 'true' : 'false'} aria-hidden={!audioOuvert}>
            <div className="studio-accordion-inner">
              <ol className="divide-y divide-[var(--studio-border)] border-t border-[var(--studio-border)]">
                {unite.lessonIds.map((lessonId, index) => {
                  const titre = titreLecon(lessonId);
                  const piste = pisteParLecon.get(lessonId);
                  const enLecture =
                    Boolean(audioGlobal?.enLecture) && audioGlobal?.piste?.id === `lecon-${lessonId}`;

                  return (
                    <li
                      key={lessonId}
                      className="flex items-center justify-between gap-2.5 px-3.5 py-2 transition hover:bg-[var(--studio-surface-muted)]/55"
                    >
                      <button
                        type="button"
                        onClick={() => lancerAudioLecon(lessonId, titre)}
                        className="flex min-w-0 flex-1 items-center gap-2.5 text-right"
                      >
                        <span className="tnum grid h-6 w-6 shrink-0 place-items-center rounded-lg border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] text-[10.5px] font-black text-[var(--studio-ink-muted)]">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        <span className="min-w-0 flex-1 text-xs font-extrabold leading-snug text-[var(--studio-ink)]">
                          {titre}
                        </span>
                      </button>

                      <button
                        type="button"
                        data-testid={`unit-lesson-audio-${lessonId}`}
                        aria-label={`استماع لملخّص ${titre}`}
                        onClick={() => lancerAudioLecon(lessonId, titre)}
                        className={`inline-flex min-h-[32px] shrink-0 items-center gap-1.5 rounded-xl border px-2.5 py-1 text-[11px] font-extrabold transition ${
                          enLecture
                            ? 'border-emerald-500/50 bg-[var(--studio-emerald-soft)] text-[var(--studio-emerald)]'
                            : 'border-[var(--studio-border)] bg-[var(--studio-surface-muted)] text-[var(--studio-ink-muted)]'
                        }`}
                      >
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
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════════ */}
      {/* الكتلة 2: التثبيت النشط · 3 د (أكمل بيانات الوثيقة + رتّب المراحل)   */}
      {/* ════════════════════════════════════════════════════════════════════ */}
      <section
        data-testid="unit-block-2-active-drill"
        aria-label="تثبيت نشط في 3 دقائق"
        className="studio-card space-y-4 p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="tnum grid h-6 w-6 place-items-center rounded-lg bg-[var(--studio-emerald)] text-[11px] font-black text-white">
              2
            </span>
            <h2 className="font-naskh text-sm font-black text-[var(--studio-ink)] sm:text-base">
              تثبيت نشط · 3 د (بلا كتابة)
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="نوع التثبيت النشط"
            className="inline-flex rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] p-0.5 text-[11px]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={ongletActifBloc2 === 'schema'}
              data-testid="unit-tab-schema"
              onClick={() => setOngletActifBloc2('schema')}
              className={`rounded-lg px-2.5 py-1 font-extrabold transition ${
                ongletActifBloc2 === 'schema'
                  ? 'bg-[var(--studio-surface)] text-[var(--studio-ink)] shadow-sm'
                  : 'text-[var(--studio-ink-muted)]'
              }`}
            >
              أكمل بيانات الوثيقة
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={ongletActifBloc2 === 'ordre'}
              data-testid="unit-tab-ordre"
              onClick={() => setOngletActifBloc2('ordre')}
              className={`rounded-lg px-2.5 py-1 font-extrabold transition ${
                ongletActifBloc2 === 'ordre'
                  ? 'bg-[var(--studio-surface)] text-[var(--studio-ink)] shadow-sm'
                  : 'text-[var(--studio-ink-muted)]'
              }`}
            >
              رتّب المراحل
            </button>
          </div>
        </div>

        {ongletActifBloc2 === 'schema' ? (
          <div className="space-y-3" data-testid="unit-schema-exercise">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-extrabold text-[var(--studio-ink)]">
                {studioPack.schemaTitre}
              </p>
              <span className="tnum text-[11px] font-bold text-[var(--studio-emerald)]">
                <BdiLtr>{nb(schemaReussies)}/4</BdiLtr>
              </span>
            </div>

            <div className="space-y-2.5">
              {studioPack.schemaEtiquettes.map((etq) => {
                const choisi = reponsesSchema[etq.numero];
                const juste = choisi === etq.bonneEtiquette;
                return (
                  <div
                    key={etq.numero}
                    className="rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/50 p-3"
                  >
                    <p className="text-xs font-bold text-[var(--studio-ink)]">
                      <span className="tnum me-2 inline-grid h-5 w-5 place-items-center rounded-md bg-[var(--studio-emerald)] text-[10.5px] font-black text-white">
                        {nb(etq.numero)}
                      </span>
                      {etq.zoneIndice}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {etq.choix.map((ch) => {
                        const sel = choisi === ch;
                        const estBonne = ch === etq.bonneEtiquette;
                        return (
                          <button
                            key={ch}
                            type="button"
                            data-testid={`unit-schema-${etq.numero}-${ch}`}
                            onClick={() =>
                              choisirEtiquetteSchema(
                                etq.numero,
                                ch,
                                etq.bonneEtiquette,
                                etq.zoneIndice,
                              )
                            }
                            className={`min-h-[34px] rounded-xl border px-2.5 py-1 text-[11.5px] font-extrabold transition ${
                              sel && estBonne
                                ? 'border-emerald-500 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200'
                                : sel && !estBonne
                                  ? 'border-rose-500 bg-rose-500/12 text-rose-700 dark:text-rose-200'
                                  : 'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink)] hover:border-emerald-500/50'
                            }`}
                          >
                            {ch}
                          </button>
                        );
                      })}
                    </div>
                    {choisi && !juste && (
                      <p className="mt-1.5 text-[11px] font-bold text-rose-600 dark:text-rose-300">
                        الصواب للرقم {nb(etq.numero)}: {etq.bonneEtiquette} (سُجّل في سجل الأخطاء).
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="space-y-3" data-testid="unit-ordre-exercise">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-extrabold text-[var(--studio-ink)]">
                {studioPack.ordreTitre}
              </p>
              {ordreChoisi.length > 0 && etatOrdre !== 'ok' && (
                <button
                  type="button"
                  onClick={() => {
                    setOrdreChoisi([]);
                    setEtatOrdre('idle');
                  }}
                  className="text-[11px] font-bold text-[var(--studio-ink-muted)] hover:underline"
                >
                  إعادة
                </button>
              )}
            </div>

            <div className="space-y-1.5">
              {studioPack.ordreEtapes.map((_, slotIdx) => {
                const idxReel = ordreChoisi[slotIdx];
                const rempli = idxReel !== undefined;
                return (
                  <button
                    key={slotIdx}
                    type="button"
                    disabled={!rempli || etatOrdre === 'ok'}
                    onClick={() => rempli && basculerEtapeOrdre(idxReel)}
                    className={`flex w-full items-center gap-2.5 rounded-xl border px-3 py-2 text-right text-xs font-bold transition ${
                      etatOrdre === 'ok'
                        ? 'border-emerald-500/55 bg-emerald-500/12 text-[var(--studio-ink)]'
                        : etatOrdre === 'erreur' && rempli && idxReel !== slotIdx
                          ? 'border-rose-500/55 bg-rose-500/10 text-[var(--studio-ink)]'
                          : rempli
                            ? 'border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)] text-[var(--studio-ink)]'
                            : 'border-dashed border-[var(--studio-border)] text-[var(--studio-ink-muted)]'
                    }`}
                  >
                    <span className="tnum grid h-5 w-5 shrink-0 place-items-center rounded-md bg-[var(--studio-emerald-soft)] text-[10.5px] font-black text-[var(--studio-emerald)]">
                      {nb(slotIdx + 1)}
                    </span>
                    <span className="min-w-0 flex-1 leading-relaxed">
                      {rempli ? studioPack.ordreEtapes[idxReel] : 'المس المرحلة الموافقة من الأسفل…'}
                    </span>
                  </button>
                );
              })}
            </div>

            {etatOrdre !== 'ok' && (
              <div className="space-y-1.5">
                {ordreMelangeBloc2.map((idxReel) => {
                  const pris = ordreChoisi.includes(idxReel);
                  return (
                    <button
                      key={idxReel}
                      type="button"
                      disabled={pris}
                      data-testid={`unit-ordre-chip-${idxReel}`}
                      onClick={() => basculerEtapeOrdre(idxReel)}
                      className={`w-full rounded-xl border px-3 py-2 text-right text-xs font-extrabold transition ${
                        pris
                          ? 'border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/40 text-[var(--studio-ink-muted)] line-through opacity-45'
                          : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)] text-[var(--studio-ink)] hover:border-emerald-500/55'
                      }`}
                    >
                      {studioPack.ordreEtapes[idxReel]}
                    </button>
                  );
                })}
              </div>
            )}

            {ordreChoisi.length === studioPack.ordreEtapes.length && etatOrdre !== 'ok' && (
              <button
                type="button"
                data-testid="unit-ordre-verify"
                onClick={verifierOrdreEtapes}
                className="studio-cta-primary w-full text-xs"
              >
                تحقّق من الترتيب
              </button>
            )}

            {etatOrdre === 'ok' && (
              <p
                role="status"
                className="rounded-xl border border-emerald-500/40 bg-emerald-500/12 px-3 py-2 text-xs font-extrabold text-emerald-700 dark:text-emerald-300"
              >
                ترتيب دقيق <BdiLtr>100%</BdiLtr> — هذه السلسلة أصبحت ثابتة في ذهنك.
              </p>
            )}
          </div>
        )}
      </section>

      {/* ════════════════════════════════════════════════════════════════════ */}
      {/* الكتلة 3: أفكار الباك المتكرّرة (مربوطة مباشرة بوضع البوصلة)          */}
      {/* ════════════════════════════════════════════════════════════════════ */}
      <section
        data-testid="unit-block-3-bac-ideas"
        aria-label="أفكار الباك المتكرّرة لهذه الوحدة"
        className="studio-card overflow-hidden"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--studio-border)] px-4 py-3 sm:px-5">
          <div className="flex items-center gap-2">
            <span className="tnum grid h-6 w-6 place-items-center rounded-lg bg-[var(--studio-emerald)] text-[11px] font-black text-white">
              3
            </span>
            <h2 className="font-naskh text-sm font-black text-[var(--studio-ink)] sm:text-base">
              أفكار الباك المتكرّرة في هذه الوحدة
            </h2>
          </div>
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
          {studioPack.ideesBac.map((idee) => (
            <button
              key={idee.id}
              type="button"
              data-testid={`unit-bac-idea-${idee.id}`}
              onClick={() => ouvrirBacEnBoussole(idee.sujetId, idee.exoNum)}
              className="flex min-h-[60px] w-full items-center justify-between gap-3 px-4 py-3 text-right transition hover:bg-[var(--studio-surface-muted)]/60 sm:px-5"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="studio-brass-tag px-2 py-0.5 text-[10px]">
                    {idee.frequence}
                  </span>
                  <span className="tnum text-[11px] font-bold text-[var(--studio-ink-muted)]">
                    باك {idee.sujetId.split('-')[0]} · ت{nb(idee.exoNum)}
                  </span>
                </div>
                <p className="mt-1 text-xs font-black leading-snug text-[var(--studio-ink)] sm:text-[13px]">
                  {idee.titre}
                </p>
              </div>
              <span className="shrink-0 text-xs font-extrabold text-[var(--studio-emerald)]">
                تدرّب ←
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════════ */}
      {/* الكتلة 4: اختبار جاهزية الفرض (10 د · /10)                           */}
      {/* ════════════════════════════════════════════════════════════════════ */}
      <section
        data-testid="unit-block-4-controle10"
        aria-label="اختبار جاهزية الفرض على 10"
        className="studio-card space-y-3 border-[var(--studio-brass-border)] p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="tnum grid h-6 w-6 place-items-center rounded-lg bg-[var(--studio-brass)] text-[11px] font-black text-[#081C15]">
              4
            </span>
            <div>
              <h2 className="font-naskh text-sm font-black text-[var(--studio-ink)] sm:text-base">
                اختبار جاهزية الفرض (<BdiLtr>10</BdiLtr> د)
              </h2>
              <p className="text-[11px] font-medium text-[var(--studio-ink-muted)]">
                سؤال درس (<BdiLtr>5 ن</BdiLtr>) + سؤال وثيقة (<BdiLtr>5 ن</BdiLtr>) · كل خطأ يُسجَّل تلقائيًا للمراجعة
              </p>
            </div>
          </div>

          {dernierScore10 !== null && (
            <span
              data-testid="unit-controle10-badge"
              className="studio-brass-tag tnum px-2.5 py-1 text-xs font-black"
            >
              آخر نتيجة: <BdiLtr>{`${nb(dernierScore10)}/10`}</BdiLtr>
            </span>
          )}
        </div>

        {!controleOuvert ? (
          <button
            type="button"
            data-testid="btn-open-unit-controle10"
            onClick={() => {
              sonClic();
              setReponsesControle({});
              setControleOuvert(true);
            }}
            className="studio-cta-primary w-full text-xs sm:text-sm"
          >
            <span>
              {dernierScore10 !== null ? (
                <>أعد اختبار جاهزية الفرض (<BdiLtr>/10</BdiLtr>)</>
              ) : (
                <>ابدأ اختبار جاهزية الفرض (<BdiLtr>/10</BdiLtr>)</>
              )}
            </span>
            <span aria-hidden="true">←</span>
          </button>
        ) : (
          <div className="space-y-3" data-testid="unit-controle10-panel">
            {studioPack.controle10.map((q, qIdx) => {
              const repIdx = reponsesControle[q.id];
              const repondu = repIdx !== undefined;
              const bon = repIdx === q.bonneIndex;
              return (
                <div
                  key={q.id}
                  className="rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/60 p-3.5"
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] font-extrabold">
                    <span className="text-[var(--studio-emerald)]">
                      {q.type === 'cours' ? 'السؤال 1 · استرجاع المعارف' : 'السؤال 2 · استغلال وثيقة'}
                    </span>
                    <span className="tnum text-[var(--studio-brass)]">
                      <BdiLtr>{nb(q.bareme)} ن</BdiLtr>
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs font-black leading-relaxed text-[var(--studio-ink)]">
                    {q.enonce}
                  </p>
                  <div className="mt-2.5 space-y-1.5">
                    {q.options.map((opt, optIdx) => {
                      const choisi = repIdx === optIdx;
                      const estVrai = optIdx === q.bonneIndex;
                      return (
                        <button
                          key={optIdx}
                          type="button"
                          data-testid={`unit-ctrl-q${qIdx}-opt${optIdx}`}
                          disabled={repondu}
                          onClick={() =>
                            repondreQuestionControle(
                              q.id,
                              optIdx,
                              q.bonneIndex,
                              q.type,
                              q.enonce,
                              q.piege,
                            )
                          }
                          className={`w-full rounded-xl border px-3 py-2 text-right text-xs font-bold transition ${
                            repondu && estVrai
                              ? 'border-emerald-500 bg-emerald-500/15 text-[var(--studio-ink)]'
                              : choisi && !estVrai
                                ? 'border-rose-500 bg-rose-500/12 text-rose-700 dark:text-rose-200'
                                : 'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink)] hover:border-emerald-500/50 disabled:opacity-65'
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {repondu && (
                    <p
                      className={`mt-2 rounded-lg border px-2.5 py-2 text-[11.5px] font-bold leading-relaxed ${
                        bon
                          ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200'
                          : 'border-rose-500/35 bg-rose-500/10 text-rose-700 dark:text-rose-200'
                      }`}
                    >
                      {bon ? <>صحيح (<BdiLtr>+5 ن</BdiLtr>): </> : 'سُجّل في سجل الأخطاء — '}
                      {q.explication}
                    </p>
                  )}
                </div>
              );
            })}

            {controleTermine && (
              <div
                data-testid="unit-controle10-result"
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-500/35 bg-[var(--studio-emerald-soft)]/60 px-4 py-3"
              >
                <div>
                  <p className="text-xs font-black text-[var(--studio-ink)]">
                    نتيجتك في اختبار الفرض:{' '}
                    <BdiLtr className="text-[var(--studio-emerald)]">
                      {`${nb(scoreControleActuel)}/10`}
                    </BdiLtr>
                  </p>
                  <p className="text-[11px] font-medium text-[var(--studio-ink-muted)]">
                    {scoreControleActuel === 10
                      ? 'جاهز تمامًا للفرض في هذه الوحدة — انتقل لتمرين باك بالبوصلة.'
                      : 'كل خطأ أُضيف تلقائيًا إلى سجلّ الأخطاء في «اليوم» و«مستواي».'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setControleOuvert(false)}
                  className="studio-btn-quiet px-3 py-1.5 text-xs font-extrabold"
                >
                  إغلاق
                </button>
              </div>
            )}
          </div>
        )}
      </section>

      {/* التصوّر العلمي + حوصلة الوحدة (بطاقات مساعدة سريعة) */}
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
              {jalonFait ? 'تمّت الحوصلة · مراجعة سريعة' : 'مخطّطات الروابط العلمية'}
            </p>
          </div>
        </button>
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
