// الشاشة الرئيسية الوحيدة لقسم «المنهجية» — أكاديمية الـ 10 دقائق المضادّة للحظّ + بوصلة التمرين (GPS).
// 3 كتل هادئة فقط: 1) بطاقة Hero GPS  2) مسار 10 دقائق (01 ← 04)  3) زرّ قاموس الأفعال (26).
// صفر SVG، صفر <textarea>، صفر تميمة، <= 80 كلمة على شاشة الاستقبال.

import { Suspense, lazy, useEffect, useState } from 'react';
import type { MouleSqueletteId } from '../../data/methodologie/academie8Min';
import {
  EVENT_METHODO_V3_MAJ,
  calculerProgressionAcademie,
  chargerMethodoV3,
  type EtatMethodoV3,
} from '../../utils/methodoStore';
import { sonClic } from '../../utils/son';
import { BdiLtr } from '../BdiLtr';
import GpsCopieSheet from './GpsCopieSheet';

const Module3Poches = lazy(() => import('./Module3Poches'));
const ModuleSquelette3Unites = lazy(() => import('./ModuleSquelette3Unites'));
const ModuleStyloRouge = lazy(() => import('./ModuleStyloRouge'));
const ModuleTexteEtSchema = lazy(() => import('./ModuleTexteEtSchema'));

export type ModuleAcademieActif = 'poches' | 'squelette' | 'stylo' | 'texte_schema' | null;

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
      className="fixed inset-0 z-[90] grid place-items-center bg-[var(--studio-canvas)] text-sm font-bold text-[var(--studio-ink-muted)]"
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
  const [moduleActif, setModuleActif] = useState<ModuleAcademieActif>(moduleInitial);
  const [mouleSqueletteActif, setMouleSqueletteActif] = useState<MouleSqueletteId | undefined>(
    mouleSqueletteInitial,
  );
  const [gpsOuvert, setGpsOuvert] = useState(ouvrirGpsInitial);

  useEffect(() => {
    if (moduleInitial) {
      setModuleActif(moduleInitial);
      setMouleSqueletteActif(mouleSqueletteInitial);
      onModuleInitialConsomme?.();
    }
  }, [moduleInitial, mouleSqueletteInitial, onModuleInitialConsomme]);

  useEffect(() => {
    onStationActiveChange?.(moduleActif !== null || gpsOuvert);
    return () => {
      onStationActiveChange?.(false);
    };
  }, [moduleActif, gpsOuvert, onStationActiveChange]);

  useEffect(() => {
    const rafraichir = () => setEtatMethodo(chargerMethodoV3());
    window.addEventListener(EVENT_METHODO_V3_MAJ, rafraichir);
    return () => window.removeEventListener(EVENT_METHODO_V3_MAJ, rafraichir);
  }, []);

  const prog = calculerProgressionAcademie(etatMethodo);

  const ouvrirBac2026 = (exoNum: 1 | 2 | 3) => {
    setModuleActif(null);
    onOuvrirSujetBacCible?.('2026-1', exoNum);
  };

  const modules = [
    {
      id: 'poches' as const,
      num: '01',
      titre: 'اقرأ التعليمة',
      duree: '2 د',
      desc: 'الكلمات المفتاحية وهيكل ورقتك وجملة البداية',
      faits: prog.poches.faits,
      total: prog.poches.total,
      termine: prog.poches.termine,
    },
    {
      id: 'squelette' as const,
      num: '02',
      titre: 'حلّل الوثيقة بيدك',
      duree: '2 د',
      desc: 'منحنى، أعمدة مقارنة بالشاهد، ومنحنى مزدوج + استنتاج',
      faits: prog.squelette.faits,
      total: prog.squelette.total,
      termine: prog.squelette.termine,
    },
    {
      id: 'stylo' as const,
      num: '03',
      titre: 'اربط واستدلّ',
      duree: '3 د',
      desc: 'استغلال (أ) ← استغلال (ب) ← الربط والمصادقة',
      faits: prog.styloRouge.faits,
      total: prog.styloRouge.total,
      termine: prog.styloRouge.termine,
    },
    {
      id: 'texte_schema' as const,
      num: '04',
      titre: 'النصّ العلمي، المخطّط وعين المصحّح',
      duree: '3 د',
      desc: 'مقدّمة بمشكل، مخطّط مقارن، وتنقيط /2',
      faits: prog.texteEtSchema.faits,
      total: prog.texteEtSchema.total,
      termine: prog.texteEtSchema.termine,
    },
  ];

  return (
    <div data-testid="methode-express-panel" className="space-y-4">
      {/* 1. بطاقة Hero العليا — GPS الورقة */}
      <section
        data-testid="card-methodo-gps-hero"
        aria-label="بوصلة التمرين في نقرتين"
        className="studio-hero studio-enter p-4 sm:p-6"
        style={{ '--studio-stagger': 1 } as React.CSSProperties}
      >
        <div className="relative z-10 space-y-3">
          <div className="space-y-1">
            <h2 className="font-naskh text-lg font-black leading-snug text-[#F3F6F4] sm:text-xl">
              خطّة تمريني في نقرتين
            </h2>
            <p className="text-xs font-medium leading-relaxed text-[#9BB3A8]">
              الفعل + الوثيقة ← خطوات الورقة وصيغة البداية.
            </p>
          </div>

          <button
            type="button"
            data-testid="btn-open-gps-copie"
            onClick={() => {
              sonClic();
              setGpsOuvert(true);
            }}
            className="studio-cta-primary w-full px-5 text-sm"
          >
            <span>افتح بوصلة التمرين</span>
            <span aria-hidden="true">←</span>
          </button>
        </div>
      </section>

      {/* 2. مسار «إتقان المنهجية في 10 دقائق» (01 ← 04) */}
      <section
        data-testid="section-academie-8min"
        aria-label="إتقان المنهجية في 10 دقائق"
        className="studio-enter space-y-2.5"
        style={{ '--studio-stagger': 2 } as React.CSSProperties}
      >
        <div className="flex items-center justify-between gap-2 px-1">
          <h3 className="font-naskh text-sm font-black text-[var(--studio-ink)] sm:text-base">
            إتقان المنهجية في 10 دقائق
          </h3>
          <span
            data-testid="academie-global-pct"
            className="tnum text-xs font-black text-[var(--studio-emerald)]"
          >
            <BdiLtr>{`${prog.pct}%`}</BdiLtr>
          </span>
        </div>

        {/* شريط التقدّم العام 0% → 100% */}
        <div
          className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--studio-border)]"
          role="progressbar"
          aria-valuenow={prog.pct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="تقدّم مسار 10 دقائق"
        >
          <div
            className="h-full rounded-full bg-[var(--studio-emerald)] transition-all duration-300"
            style={{ width: `${prog.pct}%` }}
          />
        </div>

        <div className="space-y-2.5">
          {modules.map((m) => (
            <button
              key={m.id}
              type="button"
              data-testid={`btn-module-${m.id}`}
              onClick={() => {
                sonClic();
                setModuleActif(m.id);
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

      {/* 3. مرجعان جيبيّان (سطر واحد مضغوط) */}
      <div className="studio-enter grid grid-cols-2 gap-2 pt-1" style={{ '--studio-stagger': 3 } as React.CSSProperties} data-testid="methodo-hub-ref-row">
        <button
          type="button"
          data-testid="btn-open-gps-copie"
          onClick={() => {
            sonClic();
            setGpsOuvert(true);
          }}
          className="studio-btn-quiet min-h-[44px] justify-between px-3 text-[11px]"
        >
          <span className="truncate">بوصلة الورقة (35 بطاقة)</span>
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

      {/* تحميل كسول للمحطّات الـ 4 داخل FocusShell */}
      {moduleActif && (
        <Suspense fallback={<ChargementModule />}>
          {moduleActif === 'poches' && (
            <Module3Poches
              onQuitter={() => setModuleActif(null)}
              onTerminer={onTravailEffectue}
              onModuleSuivant={() => setModuleActif('squelette')}
              onOuvrirBac2026={onOuvrirSujetBacCible ? () => ouvrirBac2026(2) : undefined}
              onOuvrirGps={() => { setModuleActif(null); setGpsOuvert(true); }}
              onOuvrirCarnet={onOuvrirDictionnaire26}
            />
          )}
          {moduleActif === 'squelette' && (
            <ModuleSquelette3Unites
              mouleInitial={mouleSqueletteActif}
              onQuitter={() => setModuleActif(null)}
              onTerminer={onTravailEffectue}
              onModuleSuivant={() => setModuleActif('stylo')}
              onOuvrirBac2026={onOuvrirSujetBacCible ? () => ouvrirBac2026(2) : undefined}
              onOuvrirGps={() => { setModuleActif(null); setGpsOuvert(true); }}
              onOuvrirCarnet={onOuvrirDictionnaire26}
            />
          )}
          {moduleActif === 'stylo' && (
            <ModuleStyloRouge
              onQuitter={() => setModuleActif(null)}
              onTerminer={onTravailEffectue}
              onModuleSuivant={() => setModuleActif('texte_schema')}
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
              onQuitter={() => setModuleActif(null)}
              onTerminer={onTravailEffectue}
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
