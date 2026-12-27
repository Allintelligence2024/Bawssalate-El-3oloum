// الشاشة الرئيسية المصفّاة لقسم «المنهجية»:
//   1) كبسولة اختيار الوحدات المفعّلة (ProgressUnitsPicker)
//   2) المحطّات الأربع (01 ← 04) بعدّادات حقيقية على الوحدات المفعّلة + حفظ masteredIds في الدوران
//   3) بطاقتان: «رتّب الآلية (11 وحدة)» + «بنك التحدّيات حسب وحدتك» (عدّاد ديناميكي)
//   4) صفّ أدوات الجيب الوحيد: «بوصلة التمرين» (عدّاد ديناميكي) + «قاموس الأفعال (26 فعلًا)»

import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import type { MouleSqueletteId } from '../../data/methodologie/academie8Min';
import {
  DEFIS_POCHES_V2,
  GRAPH_DEFIS,
  ENQUETE_DEFIS,
  GPS_DOCUMENTS,
  GPS_VERBES,
  gpsDocEstValidePourVerbe,
  type DefiPochesV2,
  type DefiGraphe,
  type DefiEnquete,
} from '../../data/methodologie/academie8Min';
import { BANQUE_UNITES, lireProgressionBanque } from '../../data/methodologie/banqueUnitesMethodo';
import { DEFIS_PREUVE_DOC } from '../../data/methodologie/preuveDocDefis';
import { DEFIS_SANAD } from '../../data/methodologie/sanadDefis';
import { DEFIS_SYNTHESE } from '../../data/methodologie/syntheseDefis';
import {
  EVENT_METHODO_V3_MAJ,
  chargerMethodoV3,
  type EtatMethodoV3,
} from '../../utils/methodoStore';
import { getEffectiveLearnedUnits } from '../../utils/learnedUnits';
import {
  appliquerRotationResult,
  chargerRotation,
  pickRotatedChallenges,
  type RotatedDefi,
} from '../../utils/methodoRotation';
import { sonClic } from '../../utils/son';
import { BdiLtr } from '../BdiLtr';
import GpsCopieSheet from './GpsCopieSheet';
import BanqueUnitesPanel from './BanqueUnitesPanel';
import DefiChaineMecanismes from './DefiChaineMecanismes';
import ProgressUnitsPicker from './ProgressUnitsPicker';

type StationId = 'poches' | 'squelette' | 'stylo' | 'texte_schema';

const BANQUE_UNITES_COUNT = BANQUE_UNITES.length;
const BANQUE_DEFIS_COUNT = BANQUE_UNITES.reduce((sum, u) => sum + u.defis.length, 0);
const GPS_CAS_COUNT = GPS_VERBES.reduce(
  (sum, v) =>
    sum + GPS_DOCUMENTS.filter((d) => gpsDocEstValidePourVerbe(v.id, d.id)).length,
  0,
);

function banqueDefis(engine: StationId): Array<Record<string, unknown> & { id: string; unitId?: string }> {
  return BANQUE_UNITES.flatMap((u) =>
    u.defis
      .filter((d) => d.engine === engine)
      .map((d) => ({ ...(d.defi as unknown as Record<string, unknown>), id: d.id, unitId: u.id })),
  );
}

function dedupeById<T extends { id: string }>(items: readonly T[]): T[] {
  const seen = new Set<string>();
  const out: T[] = [];
  for (const item of items) {
    if (seen.has(item.id)) continue;
    seen.add(item.id);
    out.push(item);
  }
  return out;
}

function playablePoolForStation(station: StationId): Array<{ id: string; unitId?: string }> {
  switch (station) {
    case 'poches':
      return dedupeById([...DEFIS_POCHES_V2, ...banqueDefis('poches')]);
    case 'squelette':
      return dedupeById([...GRAPH_DEFIS, ...banqueDefis('squelette')]);
    case 'stylo':
      return dedupeById([...ENQUETE_DEFIS, ...banqueDefis('stylo')]);
    case 'texte_schema':
      return dedupeById([...DEFIS_SYNTHESE]);
  }
}

function poolForStation(station: StationId): Array<{ id: string; unitId?: string }> {
  switch (station) {
    case 'poches':
      return dedupeById([...DEFIS_SANAD, ...DEFIS_POCHES_V2, ...banqueDefis('poches')]);
    case 'squelette':
      return dedupeById([...GRAPH_DEFIS, ...banqueDefis('squelette')]);
    case 'stylo':
      return dedupeById([
        ...DEFIS_PREUVE_DOC.map((d) => ({ id: d.id, unitId: d.unitId })),
        ...ENQUETE_DEFIS,
        ...banqueDefis('stylo'),
      ]);
    case 'texte_schema':
      return dedupeById([...DEFIS_SYNTHESE]);
  }
}

function masteredIdsForStation(
  station: StationId,
  etatMethodo: EtatMethodoV3,
  banqueProg: Record<string, true>,
  rotationMastered: readonly string[],
  extraMastered: readonly string[] = [],
): Set<string> {
  const out = new Set<string>([...rotationMastered, ...extraMastered]);
  for (const [id, done] of Object.entries(banqueProg)) {
    if (done) out.add(id);
  }
  if (station === 'poches') etatMethodo.pochesReussies.forEach((id) => out.add(id));
  else if (station === 'squelette') etatMethodo.squeletteToursReussis.forEach((id) => out.add(id));
  else if (station === 'stylo') {
    etatMethodo.styloCopiesCorrigees.forEach((id) => {
      out.add(id);
      if (id.endsWith('-enq')) out.add(id.slice(0, -4));
    });
  } else etatMethodo.texteEtSchemaEtapes.forEach((id) => out.add(id));
  return out;
}

const Module3Poches = lazy(() => import('./Module3Poches'));
const ModuleSquelette3Unites = lazy(() => import('./ModuleSquelette3Unites'));
const ModuleStyloRouge = lazy(() => import('./ModuleStyloRouge'));
const ModuleTexteEtSchema = lazy(() => import('./ModuleTexteEtSchema'));

export type ModuleAcademieActif = StationId | null;

interface Props {
  onOuvrirDictionnaire26: () => void;
  onOuvrirSujetBacCible?: (sujetId: string, exoNum: 1 | 2 | 3) => void;
  onTravailEffectue?: () => void;
  moduleInitial?: ModuleAcademieActif;
  mouleSqueletteInitial?: MouleSqueletteId;
  onModuleInitialConsomme?: () => void;
  onStationActiveChange?: (active: boolean) => void;
  ongletTexteSchemaInitial?: 'texte' | 'schema';
  ouvrirGpsInitial?: boolean;
}

function ChargementModule() {
  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-[110] grid place-items-center bg-[var(--studio-canvas)] text-sm font-bold text-[var(--studio-ink-muted)]"
    >
      جاري فتح المحطّة...
    </div>
  );
}

export default function MethodeExpressPanel({
  onOuvrirDictionnaire26,
  onOuvrirSujetBacCible,
  onTravailEffectue,
  moduleInitial = null,
  mouleSqueletteInitial,
  onModuleInitialConsomme,
  onStationActiveChange,
  ongletTexteSchemaInitial = 'texte',
  ouvrirGpsInitial = false,
}: Props) {
  const [etatMethodo, setEtatMethodo] = useState<EtatMethodoV3>(() => chargerMethodoV3());
  const [banqueProg, setBanqueProg] = useState<Record<string, true>>(() => lireProgressionBanque());
  const [rotationState, setRotationState] = useState(() => chargerRotation());
  const [moduleActif, setModuleActif] = useState<ModuleAcademieActif>(moduleInitial);
  const [mouleSqueletteActif, setMouleSqueletteActif] = useState<MouleSqueletteId | undefined>(
    mouleSqueletteInitial,
  );
  const [gpsOuvert, setGpsOuvert] = useState(ouvrirGpsInitial);
  const [banqueOuverte, setBanqueOuverte] = useState(false);
  const [chaineOuverte, setChaineOuverte] = useState(false);
  const [learnedIds, setLearnedIds] = useState<string[]>(() => getEffectiveLearnedUnits());
  const [batchTick, setBatchTick] = useState(0);
  const batchCacheRef = useRef<
    Record<string, { tick: number; items: RotatedDefi<{ id: string; unitId?: string }>[] }>
  >({});
  const rotationClosedRef = useRef(false);

  function getBatch(station: StationId) {
    const cached = batchCacheRef.current[station];
    if (cached && cached.tick === batchTick) return cached.items;
    const picked = pickRotatedChallenges({
      pool: playablePoolForStation(station),
      learnedUnitIds: learnedIds,
      count: 3,
      history: chargerRotation()[station] ?? null,
    });
    batchCacheRef.current[station] = { tick: batchTick, items: picked };
    return picked;
  }

  function ouvrirStation(station: StationId) {
    rotationClosedRef.current = false;
    batchCacheRef.current[station] = { tick: -1, items: [] };
    setBatchTick((n) => n + 1);
    setModuleActif(station);
  }

  function noterRotationVue(station: StationId, masteredIdsNew: string[] = []) {
    if (rotationClosedRef.current && masteredIdsNew.length === 0) return;
    rotationClosedRef.current = true;
    const items = batchCacheRef.current[station]?.items ?? [];
    const shownIds = items.length > 0 ? items.map((d) => d.id) : masteredIdsNew;
    if (shownIds.length > 0 || masteredIdsNew.length > 0) {
      const updated = appliquerRotationResult(
        chargerRotation(),
        station,
        shownIds,
        masteredIdsNew,
      );
      setRotationState(updated);
    }
  }

  function cloreStation(station: StationId, masteredIdsNew: string[] = []) {
    noterRotationVue(station, masteredIdsNew);
    setEtatMethodo(chargerMethodoV3());
    setBanqueProg(lireProgressionBanque());
    setModuleActif(null);
  }

  useEffect(() => {
    if (moduleInitial) {
      setModuleActif(moduleInitial);
      setMouleSqueletteActif(mouleSqueletteInitial);
      onModuleInitialConsomme?.();
    }
  }, [moduleInitial, mouleSqueletteInitial, onModuleInitialConsomme]);

  useEffect(() => {
    onStationActiveChange?.(moduleActif !== null || gpsOuvert || banqueOuverte || chaineOuverte);
    return () => {
      onStationActiveChange?.(false);
    };
  }, [moduleActif, gpsOuvert, banqueOuverte, chaineOuverte, onStationActiveChange]);

  useEffect(() => {
    const rafraichir = () => {
      setEtatMethodo(chargerMethodoV3());
      setBanqueProg(lireProgressionBanque());
      setRotationState(chargerRotation());
    };
    window.addEventListener(EVENT_METHODO_V3_MAJ, rafraichir);
    return () => window.removeEventListener(EVENT_METHODO_V3_MAJ, rafraichir);
  }, []);

  const stationStats = useMemo(() => {
    const learnedSet = new Set(learnedIds);
    const meta: Array<{
      id: StationId;
      num: string;
      titre: string;
      duree: string;
      desc: string;
    }> = [
      {
        id: 'poches',
        num: '01',
        titre: 'اقرأ السند والتعليمة',
        duree: '3 د',
        desc: 'مفاتيح السند بأشعّة X ← تفكيك التعليمة',
      },
      {
        id: 'squelette',
        num: '02',
        titre: 'حلّل وقارن الوثائق',
        duree: '3 د',
        desc: 'فرّق الصحيح من الممنوع ← ابْنِ التحليل ← صحّح ورقة تلميذ',
      },
      {
        id: 'stylo',
        num: '03',
        titre: 'اربط واستدلّ',
        duree: '3 د',
        desc: 'قصّة واحدة · إثبات من الوثيقة ← استدلال أو تصحيح',
      },
      {
        id: 'texte_schema',
        num: '04',
        titre: 'النصّ العلمي والمخطّط',
        duree: '3 د',
        desc: 'مخطّط تحصيلي حقيقي ← تحويله لنصّ علمي 5/5',
      },
    ];

    let totalDispo = 0;
    let totalMaitrises = 0;

    const list = meta.map((m) => {
      const pool = poolForStation(m.id);
      const inScope = pool.filter((d) => d.unitId !== undefined && learnedSet.has(d.unitId));
      const extraMastered =
        m.id === 'poches'
          ? (rotationState.sanad?.masteredIds ?? [])
          : m.id === 'stylo'
            ? (rotationState.preuve_doc?.masteredIds ?? [])
            : m.id === 'texte_schema'
              ? (rotationState.synthese?.masteredIds ?? [])
              : [];
      const masteredSet = masteredIdsForStation(
        m.id,
        etatMethodo,
        banqueProg,
        rotationState[m.id]?.masteredIds ?? [],
        extraMastered,
      );
      const maitrises = inScope.filter((d) => masteredSet.has(d.id)).length;
      const total = inScope.length;
      totalDispo += total;
      totalMaitrises += maitrises;
      return {
        ...m,
        faits: maitrises,
        total,
        termine: total > 0 && maitrises >= total,
      };
    });

    const pct = totalDispo > 0 ? Math.round((totalMaitrises / totalDispo) * 100) : 0;
    return { list, pct, totalDispo, totalMaitrises };
  }, [learnedIds, etatMethodo, banqueProg, rotationState]);

  if (banqueOuverte) {
    return (
      <BanqueUnitesPanel
        onFermer={() => {
          setBanqueProg(lireProgressionBanque());
          setRotationState(chargerRotation());
          setBanqueOuverte(false);
        }}
      />
    );
  }

  if (chaineOuverte) {
    return (
      <DefiChaineMecanismes
        learnedUnitIds={learnedIds}
        onFermer={() => setChaineOuverte(false)}
      />
    );
  }

  const ouvrirBac2026 = (exoNum: 1 | 2 | 3) => {
    setModuleActif(null);
    onOuvrirSujetBacCible?.('2026-1', exoNum);
  };

  return (
    <div data-testid="methode-express-panel" className="space-y-4">
      <div className="flex justify-start px-1">
        <ProgressUnitsPicker
          onApplique={(ids) => {
            setLearnedIds(ids);
            setBatchTick((n) => n + 1);
          }}
        />
      </div>

      {/* 1. المحطّات الأربع (01 ← 04) بعدّادات حقيقية على الوحدات المفعّلة */}
      <section
        data-testid="section-academie-8min"
        aria-label="محطّات المنهجية الأربع"
        className="studio-enter space-y-2.5"
        style={{ '--studio-stagger': 1 } as React.CSSProperties}
      >
        <div className="flex items-center justify-between gap-2 px-1">
          <h3 className="font-naskh text-sm font-black text-[var(--studio-ink)] sm:text-base">
            المحطّات الأربع (<BdiLtr>01 → 04</BdiLtr>)
          </h3>
          <span
            data-testid="academie-global-pct"
            className="tnum text-xs font-black text-[var(--studio-emerald)]"
          >
            <BdiLtr>{`${stationStats.pct}%`}</BdiLtr>
          </span>
        </div>

        <div
          className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--studio-border)]"
          role="progressbar"
          aria-valuenow={stationStats.pct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="تقدّم محطّات المنهجية"
        >
          <div
            className="h-full rounded-full bg-[var(--studio-emerald)] transition-all duration-300"
            style={{ width: `${stationStats.pct}%` }}
          />
        </div>

        <div className="space-y-2.5">
          {stationStats.list.map((m) => (
            <button
              key={m.id}
              type="button"
              data-testid={`btn-module-${m.id}`}
              onClick={() => {
                sonClic();
                ouvrirStation(m.id);
              }}
              className="studio-card studio-card-interactive flex w-full items-center gap-3 p-3.5 text-right"
            >
              <div
                aria-hidden="true"
                className={`tnum grid h-11 w-11 shrink-0 place-items-center rounded-xl border text-sm font-black ${
                  m.termine
                    ? 'border-emerald-500/40 bg-[var(--studio-emerald-soft)] text-[var(--studio-emerald)]'
                    : 'border-[var(--studio-border)] bg-[var(--studio-surface-muted)] text-[var(--studio-ink)]'
                }`}
              >
                {m.termine ? <span className="studio-check-glyph" /> : m.num}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-naskh text-sm font-black text-[var(--studio-ink)]">
                    {m.titre}
                  </span>
                  <span className="tnum shrink-0 text-[11px] font-bold text-[var(--studio-ink-muted)]">
                    {m.duree} · <BdiLtr>{`${m.faits} / ${m.total}`}</BdiLtr>
                  </span>
                </div>
                <p className="mt-0.5 text-xs font-medium leading-relaxed text-[var(--studio-ink-muted)]">
                  {m.desc}
                </p>
              </div>

              <span
                className="studio-chevron-inline shrink-0 text-[var(--studio-ink-muted)]"
                aria-hidden="true"
              />
            </button>
          ))}
        </div>
      </section>

      {/* 2. رتّب الآلية + بنك التحدّيات حسب وحدتك (عدّاد ديناميكي) */}
      <section
        className="studio-enter grid grid-cols-1 gap-2.5 sm:grid-cols-2"
        style={{ '--studio-stagger': 2 } as React.CSSProperties}
      >
        <button
          type="button"
          data-testid="btn-open-chaine-mecanismes"
          onClick={() => {
            sonClic();
            setChaineOuverte(true);
          }}
          className="studio-card studio-card-interactive flex w-full items-center gap-3 p-3.5 text-right"
        >
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <span className="font-naskh text-sm font-black text-[var(--studio-ink)]">
                رتّب الآلية (<BdiLtr>{`${BANQUE_UNITES_COUNT}`}</BdiLtr> وحدة)
              </span>
              <span className="tnum shrink-0 text-[11px] font-bold text-[var(--studio-ink-muted)]">
                1–2 د
              </span>
            </div>
            <p className="mt-0.5 text-xs font-medium leading-relaxed text-[var(--studio-ink-muted)]">
              4 خطوات + عنصر دخيل من وحداتك المفعّلة.
            </p>
          </div>
          <span className="studio-chevron-inline shrink-0 text-[var(--studio-ink-muted)]" aria-hidden="true" />
        </button>

        <button
          type="button"
          data-testid="btn-open-banque-unites"
          onClick={() => {
            sonClic();
            setBanqueOuverte(true);
          }}
          className="studio-card studio-card-interactive flex w-full items-center gap-3 p-3.5 text-right"
        >
          <div className="min-w-0 flex-1">
            <p className="font-naskh text-sm font-black text-[var(--studio-ink)]">
              بنك التحدّيات حسب وحدتك (<BdiLtr>{`${BANQUE_DEFIS_COUNT}`}</BdiLtr> تحدّيًا)
            </p>
            <p className="mt-0.5 text-xs font-medium leading-relaxed text-[var(--studio-ink-muted)]">
              <BdiLtr>{`${BANQUE_DEFIS_COUNT}`}</BdiLtr> تحدّيًا موزّعة على <BdiLtr>{`${BANQUE_UNITES_COUNT}`}</BdiLtr> وحدة — بنفس محرّكات المحطّات.
            </p>
          </div>
          <span className="studio-chevron-inline shrink-0 text-[var(--studio-ink-muted)]" aria-hidden="true" />
        </button>
      </section>

      {/* 3. صفّ واحد لأدوات الجيب (مرجع واحد فقط لـ btn-open-gps-copie) */}
      <div
        className="studio-enter grid grid-cols-2 gap-2 pt-1"
        style={{ '--studio-stagger': 3 } as React.CSSProperties}
        data-testid="methodo-hub-ref-row"
      >
        <button
          type="button"
          data-testid="btn-open-gps-copie"
          onClick={() => {
            sonClic();
            setGpsOuvert(true);
          }}
          className="studio-btn-quiet min-h-[44px] justify-between px-3 text-[11px]"
        >
          <span className="truncate">بوصلة التمرين (<BdiLtr>{`${GPS_CAS_COUNT}`}</BdiLtr> حالة)</span>
          <span className="studio-chevron-inline text-[var(--studio-ink-muted)]" aria-hidden="true" />
        </button>
        <button
          type="button"
          data-testid="btn-open-dictionnaire-26"
          onClick={() => {
            sonClic();
            onOuvrirDictionnaire26();
          }}
          className="studio-btn-quiet min-h-[44px] justify-between px-3 text-[11px]"
        >
          <span className="truncate">قاموس الأفعال (26 فعلًا)</span>
          <span className="studio-chevron-inline text-[var(--studio-ink-muted)]" aria-hidden="true" />
        </button>
      </div>

      {/* بوصلة التمرين (GPS الورقة) */}
      <GpsCopieSheet
        ouvert={gpsOuvert}
        onFermer={() => setGpsOuvert(false)}
        onOuvrirSujetBacCible={onOuvrirSujetBacCible}
      />

      {/* تحميل كسول للمحطّات الـ 4 */}
      {moduleActif && (
        <Suspense fallback={<ChargementModule />}>
          {moduleActif === 'poches' && (
            <Module3Poches
              customDefis={getBatch('poches') as unknown as DefiPochesV2[]}
              learnedUnitIds={learnedIds}
              onExitCustom={() => cloreStation('poches')}
              onQuitter={() => cloreStation('poches')}
              onTerminer={(mIds) => {
                noterRotationVue('poches', mIds ?? []);
                onTravailEffectue?.();
              }}
              onModuleSuivant={() => {
                cloreStation('poches');
                ouvrirStation('squelette');
              }}
              onOuvrirBac2026={onOuvrirSujetBacCible ? () => ouvrirBac2026(2) : undefined}
              onOuvrirGps={() => {
                setModuleActif(null);
                setGpsOuvert(true);
              }}
              onOuvrirCarnet={onOuvrirDictionnaire26}
            />
          )}
          {moduleActif === 'squelette' && (
            <ModuleSquelette3Unites
              customDefis={getBatch('squelette') as unknown as DefiGraphe[]}
              onExitCustom={() => cloreStation('squelette')}
              mouleInitial={mouleSqueletteActif}
              onQuitter={() => cloreStation('squelette')}
              onTerminer={(mIds) => {
                noterRotationVue('squelette', mIds ?? []);
                onTravailEffectue?.();
              }}
              onModuleSuivant={() => {
                cloreStation('squelette');
                ouvrirStation('stylo');
              }}
              onOuvrirBac2026={onOuvrirSujetBacCible ? () => ouvrirBac2026(2) : undefined}
              onOuvrirGps={() => {
                setModuleActif(null);
                setGpsOuvert(true);
              }}
              onOuvrirCarnet={onOuvrirDictionnaire26}
            />
          )}
          {moduleActif === 'stylo' && (
            <ModuleStyloRouge
              customDefis={getBatch('stylo') as unknown as DefiEnquete[]}
              learnedUnitIds={learnedIds}
              onExitCustom={() => cloreStation('stylo')}
              onQuitter={() => cloreStation('stylo')}
              onTerminer={(mIds) => {
                noterRotationVue('stylo', mIds ?? []);
                onTravailEffectue?.();
              }}
              onModuleSuivant={() => {
                cloreStation('stylo');
                ouvrirStation('texte_schema');
              }}
              onOuvrirGps={() => {
                setModuleActif(null);
                setGpsOuvert(true);
              }}
              onOuvrirCarnet={onOuvrirDictionnaire26}
              onOuvrirBac2026={onOuvrirSujetBacCible ? () => ouvrirBac2026(3) : undefined}
            />
          )}
          {moduleActif === 'texte_schema' && (
            <ModuleTexteEtSchema
              learnedUnitIds={learnedIds}
              onExitCustom={() => cloreStation('texte_schema')}
              onQuitter={() => cloreStation('texte_schema')}
              onTerminer={(mIds) => {
                noterRotationVue('texte_schema', mIds ?? []);
                onTravailEffectue?.();
              }}
              ongletInitial={ongletTexteSchemaInitial}
              onOuvrirGps={() => {
                setModuleActif(null);
                setGpsOuvert(true);
              }}
              onOuvrirCarnet={onOuvrirDictionnaire26}
              onOuvrirBac2026={onOuvrirSujetBacCible ? () => ouvrirBac2026(1) : undefined}
            />
          )}
        </Suspense>
      )}
    </div>
  );
}
