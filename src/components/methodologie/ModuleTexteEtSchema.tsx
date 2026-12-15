// المحطّة 04 — سرّ النصّ العلمي والمخطّط (3 د · تحقّق مجمّع + قفل مزدوج ومفاتيح الأسهم):
// الجزء أ: العمود الفقري للنصّ العلمي (قفل المقدّمة بمجهول العدد ← 5 لبنات عرض ← بنك كلمات 0.25 ن + وضع الورقة البيضاء بالتمويه).
// الجزء ب: المخطّط المزدوج (تحديد نوع المخطّط ← مرآة الشاهد/المبيد بقفل مزدوج: خانات + مفاتيح الأسهم → / + / ✕).

import { useMemo, useState } from 'react';
import {
  DATA_TEXTE_ET_SCHEMA,
  type BriqueTexteDev,
  type NoeudMiroir,
  type TypeFlecheSchema,
} from '../../data/methodologie/academie8Min';
import {
  calculerPointsEssai,
  cloreErreursSiStationReussie,
  enregistrerErreurMethodo,
  enregistrerEtapeTexteSchema,
} from '../../utils/methodoStore';
import { sonApplaudissement, sonClic, sonFaux, sonJuste } from '../../utils/son';
import { BdiLtr, ScientificText } from '../BdiLtr';
import FocusShell from '../FocusShell';

interface Props {
  onQuitter: () => void;
  onTerminer?: () => void;
  onOuvrirGps?: () => void;
  onOuvrirBac2026?: () => void;
  ongletInitial?: 'texte' | 'schema';
}

type EtapeId = 'texte_intro' | 'texte_dev' | 'texte_cloze' | 'schema_format' | 'schema_miroir';
type EtatFleche = '؟' | TypeFlecheSchema;

const CYCLE_FLECHES: readonly TypeFlecheSchema[] = ['→', '+', '✕'];

function flecheSuivante(actuelle: EtatFleche): TypeFlecheSchema {
  if (actuelle === '؟') return '→';
  const idx = CYCLE_FLECHES.indexOf(actuelle);
  return CYCLE_FLECHES[(idx + 1) % CYCLE_FLECHES.length];
}

const EQUIV_QB_TRANSFERT = new Set(['نقل الإلكترونات لـ QB', 'نقل الإلكترونات إلى QB']);

function slotMiroirCorrespond(valeur: string | undefined, attendu: string | undefined): boolean {
  if (!valeur || !attendu) return false;
  if (valeur === attendu) return true;
  return EQUIV_QB_TRANSFERT.has(valeur) && EQUIV_QB_TRANSFERT.has(attendu);
}

function libelleFleche(f: EtatFleche): string {
  if (f === '→') return '→ يؤدّي إلى';
  if (f === '+') return '+ تنشيط';
  if (f === '✕') return '✕ تثبيط';
  return '؟ اختر سهمًا';
}

function TexteMiroir({ text }: { text: string }) {
  return <ScientificText text={text} />;
}

export default function ModuleTexteEtSchema({
  onQuitter,
  onTerminer,
  onOuvrirGps,
  onOuvrirBac2026,
  ongletInitial = 'texte',
}: Props) {
  const { texte, schema } = DATA_TEXTE_ET_SCHEMA;

  const [etape, setEtape] = useState<EtapeId>(
    ongletInitial === 'schema' ? 'schema_format' : 'texte_intro',
  );
  const [termine, setTermine] = useState(false);
  const [pointsSession, setPointsSession] = useState(0);

  // ── 1) قفل المقدّمة بمجهول العدد ──
  const [introSel, setIntroSel] = useState<string[]>([]);
  const [introEssais, setIntroEssais] = useState(0);
  const [introErr, setIntroErr] = useState<string | null>(null);
  const [introOk, setIntroOk] = useState(false);

  // ── 2أ) ترتيب 5 لبنات عرض (+2 فخّ) ──
  const [devPlaces, setDevPlaces] = useState<BriqueTexteDev[]>([]);
  const [devEssais, setDevEssais] = useState(0);
  const [devErr, setDevErr] = useState<string | null>(null);
  const [devOk, setDevOk] = useState(false);

  // ── 2ب) بنك الكلمات المفتاحية + وضع الورقة البيضاء (التمويه) ──
  const banqueCloze = useMemo(
    () => [
      texte.clozeBonnes[1],
      texte.clozeDistracteurs[0],
      texte.clozeBonnes[0],
      texte.clozeDistracteurs[1],
      texte.clozeBonnes[3],
      texte.clozeBonnes[2],
      texte.clozeDistracteurs[2],
    ],
    [texte],
  );
  const [clozeActif, setClozeActif] = useState(0);
  const [clozeRemplis, setClozeRemplis] = useState<Record<number, string>>({});
  const [clozeEssais, setClozeEssais] = useState(0);
  const [clozeErr, setClozeErr] = useState<string | null>(null);
  const [clozeOk, setClozeOk] = useState(false);
  const [modeFlou, setModeFlou] = useState(false);
  const [revelesFlou, setRevelesFlou] = useState<Record<number, boolean>>({});

  // ── 3) تحديد نوع المخطّط المطلوب ──
  const [formatSel, setFormatSel] = useState<'tafsiri' | 'wadifi' | 'tahsili' | null>(null);
  const [formatEssais, setFormatEssais] = useState(0);
  const [formatErr, setFormatErr] = useState<string | null>(null);
  const [formatOk, setFormatOk] = useState(false);

  // ── 4) مرآة الشاهد / المبيد بالقفل المزدوج (خانات + مفاتيح الأسهم) ──
  const slotsMiroir = useMemo<NoeudMiroir[]>(
    () => schema.branches.flatMap((b) => b.noeuds.filter((n) => Boolean(n.bonne))),
    [schema.branches],
  );
  const noeudsFleches = useMemo<NoeudMiroir[]>(
    () => schema.branches.flatMap((b) => b.noeuds.filter((n) => Boolean(n.flecheAttendue))),
    [schema.branches],
  );
  const banqueMiroir = useMemo(
    () => [
      slotsMiroir[2]?.bonne ?? '',
      schema.distracteurs[0] ?? '',
      slotsMiroir[0]?.bonne ?? '',
      slotsMiroir[3]?.bonne ?? '',
      schema.distracteurs[1] ?? '',
      slotsMiroir[1]?.bonne ?? '',
    ].filter(Boolean),
    [slotsMiroir, schema.distracteurs],
  );

  const [miroirSlotActif, setMiroirSlotActif] = useState<string>(slotsMiroir[0]?.id ?? '');
  const [miroirRemplis, setMiroirRemplis] = useState<Record<string, string>>({});
  const [fleches, setFleches] = useState<Record<string, EtatFleche>>(() => {
    const init: Record<string, EtatFleche> = {};
    for (const n of noeudsFleches) init[n.id] = '؟';
    return init;
  });
  const [miroirEssais, setMiroirEssais] = useState(0);
  const [miroirErr, setMiroirErr] = useState<string | null>(null);
  const [miroirOk, setMiroirOk] = useState(false);

  const ongletActif: 'texte' | 'schema' = etape.startsWith('texte') ? 'texte' : 'schema';
  const indexEtape =
    etape === 'texte_intro'
      ? 1
      : etape === 'texte_dev'
        ? 2
        : etape === 'texte_cloze'
          ? 3
          : etape === 'schema_format'
            ? 4
            : 5;

  // ── معالجات التحقّق المجمّع ──
  function validerIntro() {
    if (introOk || introSel.length === 0) return;
    const attendues = texte.verrouIntro.options.filter((o) => o.valide).map((o) => o.id);
    const exact =
      introSel.length === attendues.length && attendues.every((id) => introSel.includes(id));

    if (exact) {
      sonJuste();
      const pts = calculerPointsEssai(0.5, introEssais);
      setPointsSession((p) => Number((p + pts).toFixed(2)));
      setIntroOk(true);
      setIntroErr(null);
      enregistrerEtapeTexteSchema('texte_intro', pts);
      return;
    }

    sonFaux();
    setIntroEssais((n) => n + 1);
    setIntroErr(texte.verrouIntro.whyAr);
    enregistrerErreurMethodo({
      id: 'methodo-ts-intro',
      uniteId: texte.uniteId,
      competence: 'texte',
      sourceId: 'texte_schema:intro',
      titre: 'شروط مقدّمة النصّ العلمي والمشكل',
      detail: texte.verrouIntro.whyAr,
    });
  }

  function validerDev() {
    if (devOk || devPlaces.length !== 5) return;
    const piege = devPlaces.find((b) => b.ordreCible === null);
    const mauvaisOrdre = devPlaces.some((b, idx) => b.ordreCible !== idx);

    if (!piege && !mauvaisOrdre) {
      sonJuste();
      const pts = calculerPointsEssai(1.0, devEssais);
      setPointsSession((p) => Number((p + pts).toFixed(2)));
      setDevOk(true);
      setDevErr(null);
      return;
    }

    sonFaux();
    setDevEssais((n) => n + 1);
    const msg = piege ? piege.whyAr : texte.devWhyAr;
    setDevErr(msg);
    enregistrerErreurMethodo({
      id: 'methodo-ts-dev',
      uniteId: texte.uniteId,
      competence: 'texte',
      sourceId: 'texte_schema:dev',
      titre: 'العمود الفقري لعرض النصّ العلمي',
      detail: msg,
      piege: piege?.texte,
    });
  }

  function validerCloze() {
    if (clozeOk) return;
    const tousRemplis = texte.clozeBonnes.every((_, idx) => Boolean(clozeRemplis[idx]));
    if (!tousRemplis) return;

    const exact = texte.clozeBonnes.every((bonne, idx) => clozeRemplis[idx] === bonne);
    if (exact) {
      sonJuste();
      const pts = calculerPointsEssai(1.0, clozeEssais);
      setPointsSession((p) => Number((p + pts).toFixed(2)));
      setClozeOk(true);
      setClozeErr(null);
      enregistrerEtapeTexteSchema('texte_dev_cloze', pts);
      return;
    }

    sonFaux();
    setClozeEssais((n) => n + 1);
    const distracteurCloze = Object.values(clozeRemplis).find((mot) => Boolean(texte.whyAr[mot]));
    const msgCloze = distracteurCloze ? texte.whyAr[distracteurCloze] : texte.clozeWhyAr;
    setClozeErr(msgCloze);
    enregistrerErreurMethodo({
      id: 'methodo-ts-cloze',
      uniteId: texte.uniteId,
      competence: 'texte',
      sourceId: 'texte_schema:cloze',
      titre: 'الكلمات المفتاحية للنصّ العلمي',
      detail: msgCloze,
      piege: distracteurCloze,
    });
  }

  function validerFormat() {
    if (formatOk || !formatSel) return;
    if (formatSel === schema.verrouFormat.bonneId) {
      sonJuste();
      const pts = calculerPointsEssai(0.5, formatEssais);
      setPointsSession((p) => Number((p + pts).toFixed(2)));
      setFormatOk(true);
      setFormatErr(null);
      enregistrerEtapeTexteSchema('schema_format', pts);
      return;
    }

    sonFaux();
    setFormatEssais((n) => n + 1);
    setFormatErr(schema.verrouFormat.whyAr);
    enregistrerErreurMethodo({
      id: 'methodo-ts-format',
      uniteId: schema.uniteId,
      competence: 'texte',
      sourceId: 'texte_schema:format',
      titre: 'التمييز بين التفسيري والوظيفي والتحصيلي',
      detail: schema.verrouFormat.whyAr,
    });
  }

  function validerMiroir() {
    if (miroirOk) return;
    const tousSlots = slotsMiroir.every((n) => Boolean(miroirRemplis[n.id]));
    const toutesFleches = noeudsFleches.every((n) => fleches[n.id] && fleches[n.id] !== '؟');
    if (!tousSlots || !toutesFleches) return;

    const slotsOk = slotsMiroir.every((n) => slotMiroirCorrespond(miroirRemplis[n.id], n.bonne));
    const flechesOk = noeudsFleches.every((n) => fleches[n.id] === n.flecheAttendue);

    if (slotsOk && flechesOk) {
      sonJuste();
      const pts = calculerPointsEssai(1.0, miroirEssais);
      setPointsSession((p) => Number((p + pts).toFixed(2)));
      setMiroirOk(true);
      setMiroirErr(null);
      enregistrerEtapeTexteSchema('schema_miroir', pts);
      return;
    }

    sonFaux();
    setMiroirEssais((n) => n + 1);
    const distracteurMiroir = !slotsOk
      ? Object.values(miroirRemplis).find((mot) => Boolean(schema.whyAr[mot]))
      : undefined;
    const msg = !slotsOk
      ? distracteurMiroir
        ? schema.whyAr[distracteurMiroir]
        : schema.whySlotsAr
      : schema.whyArrowsAr;
    setMiroirErr(msg);
    enregistrerErreurMethodo({
      id: 'methodo-ts-miroir',
      uniteId: schema.uniteId,
      competence: 'texte',
      sourceId: 'texte_schema:miroir',
      titre: !slotsOk ? 'خانات مرآة المخطّط التحصيلي' : 'مفاتيح أسهم المخطّط (→ / + / ✕)',
      detail: msg,
      piege: distracteurMiroir,
    });
  }

  if (termine) {
    return (
      <FocusShell
        titre="سرّ النصّ العلمي والمخطّط"
        progression={{ actuel: 5, total: 5, pct: 100 }}
        onQuitter={onQuitter}
        testId="module-texte-schema-done"
      >
        <section className="studio-card studio-enter space-y-5 p-5 sm:p-6">
          <div className="space-y-1.5 text-center">
            <p className="text-xs font-extrabold text-[var(--studio-emerald)]">
              أنهيت المحطّة 04 · جاهز لـ ت1 والمخطّط!
            </p>
            <h2 className="font-naskh text-xl font-black text-[var(--studio-ink)]">
              نقطتك الحقيقية:{' '}
              <BdiLtr className="tnum text-[var(--studio-emerald)]">
                {`${pointsSession.toFixed(2)} / 4.00`}
              </BdiLtr>{' '}
              <span className="text-[var(--studio-emerald)]">ن</span>
            </h2>
            <p className="text-xs font-semibold text-[var(--studio-ink-muted)]">
              تمّ حفظ أخطائك تلقائيًا في دفتر «مستواي» لتجنّبها يوم البكالوريا.
            </p>
          </div>

          <div className="space-y-2.5">
            {onOuvrirBac2026 && (
              <button
                type="button"
                data-testid="ts-bac2026-btn"
                onClick={() => {
                  sonClic();
                  onOuvrirBac2026();
                }}
                className="studio-cta-primary w-full px-4 text-sm"
              >
                <span>
                  طبّق الآن على باك <BdiLtr>2026</BdiLtr>
                </span>
                <span aria-hidden="true">←</span>
              </button>
            )}
            {onOuvrirGps && (
              <button
                type="button"
                data-testid="ts-open-gps-btn"
                onClick={() => {
                  sonClic();
                  onOuvrirGps();
                }}
                className="studio-btn-quiet w-full min-h-[44px] px-4 text-xs"
              >
                افتح بوصلة تمرينك (GPS)
              </button>
            )}
          </div>
        </section>
      </FocusShell>
    );
  }

  // ── حساب زرّ الفوتر حسب الخطوة النشطة ──
  const tousClozeRemplis = texte.clozeBonnes.every((_, idx) => Boolean(clozeRemplis[idx]));
  const tousSlotsMiroir = slotsMiroir.every((n) => Boolean(miroirRemplis[n.id]));
  const toutesFlechesMiroir = noeudsFleches.every((n) => fleches[n.id] && fleches[n.id] !== '؟');

  let footer: React.ReactNode = null;
  if (etape === 'texte_intro') {
    footer = introOk ? (
      <button
        type="button"
        data-testid="ts-next-to-dev-btn"
        onClick={() => {
          sonClic();
          setEtape('texte_dev');
        }}
        className="studio-cta-primary w-full px-4 text-sm"
      >
        <span>التالي: العمود الفقري للعرض</span>
        <span aria-hidden="true">←</span>
      </button>
    ) : (
      <button
        type="button"
        data-testid="ts-intro-validate-btn"
        disabled={introSel.length === 0}
        onClick={validerIntro}
        className="studio-cta-primary w-full px-4 text-sm disabled:cursor-not-allowed disabled:opacity-45"
      >
        <span>تحقّق</span>
      </button>
    );
  } else if (etape === 'texte_dev') {
    footer = devOk ? (
      <button
        type="button"
        data-testid="ts-next-to-cloze-btn"
        onClick={() => {
          sonClic();
          setEtape('texte_cloze');
        }}
        className="studio-cta-primary w-full px-4 text-sm"
      >
        <span>التالي: بنك الكلمات المفتاحية</span>
        <span aria-hidden="true">←</span>
      </button>
    ) : (
      <button
        type="button"
        data-testid="ts-dev-validate-btn"
        disabled={devPlaces.length !== 5}
        onClick={validerDev}
        className="studio-cta-primary w-full px-4 text-sm disabled:cursor-not-allowed disabled:opacity-45"
      >
        <span>تحقّق من العرض</span>
      </button>
    );
  } else if (etape === 'texte_cloze') {
    footer = clozeOk ? (
      <button
        type="button"
        data-testid="ts-next-to-schema-btn"
        onClick={() => {
          sonClic();
          setEtape('schema_format');
        }}
        className="studio-cta-primary w-full px-4 text-sm"
      >
        <span>الجزء ب: المخطّط المزدوج</span>
        <span aria-hidden="true">←</span>
      </button>
    ) : (
      <button
        type="button"
        data-testid="ts-cloze-validate-btn"
        disabled={!tousClozeRemplis}
        onClick={validerCloze}
        className="studio-cta-primary w-full px-4 text-sm disabled:cursor-not-allowed disabled:opacity-45"
      >
        <span>تحقّق من الكلمات</span>
      </button>
    );
  } else if (etape === 'schema_format') {
    footer = formatOk ? (
      <button
        type="button"
        data-testid="ts-next-to-miroir-btn"
        onClick={() => {
          sonClic();
          setEtape('schema_miroir');
        }}
        className="studio-cta-primary w-full px-4 text-sm"
      >
        <span>التالي: مرآة المخطّط والأسهم</span>
        <span aria-hidden="true">←</span>
      </button>
    ) : (
      <button
        type="button"
        data-testid="ts-format-validate-btn"
        disabled={!formatSel}
        onClick={validerFormat}
        className="studio-cta-primary w-full px-4 text-sm disabled:cursor-not-allowed disabled:opacity-45"
      >
        <span>تحقّق</span>
      </button>
    );
  } else {
    footer = miroirOk ? (
      <button
        type="button"
        data-testid="ts-finish-btn"
        onClick={() => {
          sonApplaudissement();
          const scoreSessionPct = Math.round((pointsSession / 4.0) * 100);
          cloreErreursSiStationReussie('texte_schema', scoreSessionPct);
          setTermine(true);
          onTerminer?.();
        }}
        className="studio-cta-primary w-full px-4 text-sm"
      >
        <span>إنهاء المحطّة 04</span>
        <span aria-hidden="true">←</span>
      </button>
    ) : (
      <button
        type="button"
        data-testid="ts-miroir-validate-btn"
        disabled={!tousSlotsMiroir || !toutesFlechesMiroir}
        onClick={validerMiroir}
        className="studio-cta-primary w-full px-4 text-sm disabled:cursor-not-allowed disabled:opacity-45"
      >
        <span>تحقّق من المخطّط</span>
      </button>
    );
  }

  return (
    <FocusShell
      titre="سرّ النصّ العلمي والمخطّط"
      progression={{ actuel: indexEtape, total: 5 }}
      onQuitter={onQuitter}
      footerAction={footer}
      testId="module-texte-schema"
    >
      <div className="space-y-3.5">
        {/* مبدّل الجزء أ (النصّ العلمي) / الجزء ب (المخطّط المزدوج) */}
        <div
          role="tablist"
          aria-label="أجزاء النصّ العلمي والمخطّط"
          className="grid grid-cols-2 gap-1.5 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={ongletActif === 'texte'}
            data-testid="ts-tab-texte"
            onClick={() => {
              sonClic();
              setEtape(clozeOk ? 'texte_cloze' : devOk ? 'texte_cloze' : introOk ? 'texte_dev' : 'texte_intro');
            }}
            className={`min-h-[40px] rounded-lg px-2 text-xs font-extrabold transition ${
              ongletActif === 'texte'
                ? 'bg-[var(--studio-surface)] text-[var(--studio-ink)] shadow-sm'
                : 'text-[var(--studio-ink-muted)] hover:text-[var(--studio-ink)]'
            }`}
          >
            أ · النصّ العلمي
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={ongletActif === 'schema'}
            data-testid="ts-tab-schema"
            onClick={() => {
              sonClic();
              setEtape(formatOk ? 'schema_miroir' : 'schema_format');
            }}
            className={`min-h-[40px] rounded-lg px-2 text-xs font-extrabold transition ${
              ongletActif === 'schema'
                ? 'bg-[var(--studio-surface)] text-[var(--studio-ink)] shadow-sm'
                : 'text-[var(--studio-ink-muted)] hover:text-[var(--studio-ink)]'
            }`}
          >
            ب · المخطّط والأسهم
          </button>
        </div>

        {/* ═══ الخطوة 1: قفل المقدّمة بمجهول العدد (+0.50 ن) ═══ */}
        {etape === 'texte_intro' && (
          <div data-testid="ts-step-intro" className="space-y-3">
            <article className="studio-card studio-enter space-y-2 p-4">
              <div className="flex items-center justify-between gap-2 text-xs font-bold text-[var(--studio-ink-muted)]">
                <span>{texte.uniteLabel}</span>
                <span className="text-[11px] font-extrabold text-[var(--studio-brass)]">
                  اختر كلّ الإجابات الصحيحة
                </span>
              </div>
              <h2 className="font-naskh text-base font-black leading-relaxed text-[var(--studio-ink)]">
                <ScientificText text={texte.verrouIntro.question} />
              </h2>
            </article>

            <div className="space-y-2" role="group" aria-label="شروط المقدّمة والمشكل">
              {texte.verrouIntro.options.map((opt) => {
                const cochee = introSel.includes(opt.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="checkbox"
                    aria-checked={cochee}
                    disabled={introOk}
                    data-testid={`ts-intro-opt-${opt.id}`}
                    data-valid={opt.valide ? 'true' : 'false'}
                    onClick={() => {
                      sonClic();
                      setIntroErr(null);
                      setIntroSel((prev) =>
                        prev.includes(opt.id) ? prev.filter((id) => id !== opt.id) : [...prev, opt.id],
                      );
                    }}
                    className={`flex min-h-[46px] w-full items-center gap-3 rounded-xl border px-3.5 py-2.5 text-right text-xs font-extrabold transition ${
                      introOk && opt.valide
                        ? 'border-[var(--studio-success-border)] bg-[var(--studio-success-bg)] text-[var(--studio-success-ink)]'
                        : cochee
                          ? 'border-[var(--studio-brass)] bg-[var(--studio-brass-soft)] text-[var(--studio-ink)] ring-1 ring-[var(--studio-brass-border)]'
                          : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)] text-[var(--studio-ink)]'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`grid h-5 w-5 shrink-0 place-items-center rounded-md border text-[11px] font-black ${
                        cochee
                          ? 'border-[var(--studio-brass)] bg-[var(--studio-brass)] text-white'
                          : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)]'
                      }`}
                    >
                      {cochee ? '✓' : ''}
                    </span>
                    <span className="min-w-0 flex-1 leading-relaxed">
                      <ScientificText text={opt.texte} />
                    </span>
                  </button>
                );
              })}
            </div>

            {introErr && !introOk && (
              <p
                role="alert"
                data-testid="ts-intro-err"
                className="rounded-xl border border-[var(--studio-danger-border)] bg-[var(--studio-danger-bg)] px-3.5 py-2.5 text-xs font-bold text-[var(--studio-danger-ink)]"
              >
                ✕ <ScientificText text={introErr} />
              </p>
            )}
            {introOk && (
              <p
                role="status"
                data-testid="ts-intro-ok"
                className="rounded-xl border border-[var(--studio-success-border)] bg-[var(--studio-success-bg)] px-3.5 py-2.5 text-xs font-extrabold text-[var(--studio-success-ink)]"
              >
                ✓ مضبوط · <BdiLtr>+0.50 ن</BdiLtr> مقفلة للمقدّمة والمشكل العلمي!
              </p>
            )}
          </div>
        )}

        {/* ═══ الخطوة 2أ: تجميع 5 لبنات للعرض (+2 فخّ خارج الموضوع) ═══ */}
        {etape === 'texte_dev' && (
          <div data-testid="ts-step-dev" className="space-y-3">
            <p className="px-1 text-xs font-extrabold text-[var(--studio-ink)]">
              {texte.devConsigne}
            </p>

            <section
              data-testid="ts-dev-stack"
              className="studio-card space-y-1.5 p-3"
              aria-label="العمود الفقري للعرض"
            >
              {[0, 1, 2, 3, 4].map((pos) => {
                const b = devPlaces[pos];
                return (
                  <button
                    key={pos}
                    type="button"
                    disabled={!b || devOk}
                    data-testid={`ts-dev-slot-${pos}`}
                    onClick={() => {
                      if (!b || devOk) return;
                      sonClic();
                      setDevErr(null);
                      setDevPlaces((prev) => prev.filter((_, i) => i !== pos));
                    }}
                    className={`flex min-h-[42px] w-full items-center justify-between gap-2 rounded-xl border px-3 py-2 text-right text-xs font-extrabold transition ${
                      devOk
                        ? 'border-[var(--studio-success-border)] bg-[var(--studio-success-bg)] text-[var(--studio-success-ink)]'
                        : b
                          ? 'border-[var(--studio-brass)] bg-[var(--studio-brass-soft)] text-[var(--studio-ink)]'
                          : 'border-dashed border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)] text-[var(--studio-ink-muted)]'
                    }`}
                  >
                    <span className="tnum shrink-0 text-[11px] font-black text-[var(--studio-ink-muted)]">
                      <BdiLtr>{`${pos + 1}`}</BdiLtr>
                    </span>
                    <span className="min-w-0 flex-1 leading-snug">
                      {b ? <ScientificText text={b.texte} /> : 'المس لبنة من الأسفل'}
                    </span>
                    {b && !devOk && <span className="shrink-0 text-[11px]">✕</span>}
                  </button>
                );
              })}
            </section>

            {devErr && !devOk && (
              <p
                role="alert"
                data-testid="ts-dev-err"
                className="rounded-xl border border-[var(--studio-danger-border)] bg-[var(--studio-danger-bg)] px-3.5 py-2.5 text-xs font-bold text-[var(--studio-danger-ink)]"
              >
                ✕ <ScientificText text={devErr} />
              </p>
            )}

            {devOk && (
              <p
                role="status"
                data-testid="ts-dev-ok"
                className="rounded-xl border border-[var(--studio-success-border)] bg-[var(--studio-success-bg)] px-3.5 py-2.5 text-xs font-extrabold text-[var(--studio-success-ink)]"
              >
                ✓ العمود الفقري للعرض والخاتمة متماسك تمامًا!
              </p>
            )}

            {!devOk && (
              <div className="space-y-1.5">
                {texte.devBriques.map((b) => {
                  const placee = devPlaces.some((x) => x.id === b.id);
                  return (
                    <button
                      key={b.id}
                      type="button"
                      data-testid={`ts-dev-brick-${b.id}`}
                      data-order={b.ordreCible === null ? 'trap' : String(b.ordreCible)}
                      disabled={placee || devPlaces.length >= 5}
                      onClick={() => {
                        sonClic();
                        setDevErr(null);
                        setDevPlaces((prev) => [...prev, b]);
                      }}
                      className={`min-h-[42px] w-full rounded-xl border px-3 py-2 text-right text-xs font-bold transition ${
                        placee
                          ? 'border-[var(--studio-border)] bg-[var(--studio-surface-muted)] text-[var(--studio-ink-muted)] opacity-45'
                          : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)] text-[var(--studio-ink)] hover:border-[var(--studio-emerald)]'
                      }`}
                    >
                      <ScientificText text={b.texte} />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ═══ الخطوة 2ب: بنك الكلمات المفتاحية + وضع الورقة البيضاء بالتمويه ═══ */}
        {etape === 'texte_cloze' && (
          <div data-testid="ts-step-cloze" className="space-y-3">
            <div className="flex items-center justify-between gap-2 px-1 text-xs font-bold text-[var(--studio-ink-muted)]">
              <span>أكمل الكلمات المفتاحية (<BdiLtr>0.25 ن</BdiLtr> لكلّ فراغ):</span>
              <span className="tnum font-black text-[var(--studio-emerald)]">
                <BdiLtr>{`${Object.keys(clozeRemplis).length} / ${texte.clozeBonnes.length}`}</BdiLtr>
              </span>
            </div>

            <article className="studio-card p-4 text-sm font-bold leading-loose text-[var(--studio-ink)]">
              {texte.clozeSegments.map((seg, i) => {
                const mot = clozeRemplis[i];
                const estFloute = clozeOk && modeFlou && !revelesFlou[i];
                return (
                  <span key={i}>
                    <ScientificText text={seg} />
                    {i < texte.clozeBonnes.length && (
                      <button
                        type="button"
                        data-testid={`ts-cloze-slot-${i}`}
                        data-blurred={estFloute ? 'true' : 'false'}
                        onClick={() => {
                          sonClic();
                          if (clozeOk) {
                            if (modeFlou) {
                              setRevelesFlou((p) => ({ ...p, [i]: !p[i] }));
                            }
                            return;
                          }
                          setClozeErr(null);
                          if (mot) {
                            setClozeRemplis((prev) => {
                              const next = { ...prev };
                              delete next[i];
                              return next;
                            });
                          }
                          setClozeActif(i);
                        }}
                        className={`mx-1 inline-flex min-h-[32px] items-center rounded-lg border px-2 py-0.5 text-xs font-black transition ${
                          clozeOk
                            ? 'border-[var(--studio-success-border)] bg-[var(--studio-success-bg)] text-[var(--studio-success-ink)]'
                            : mot
                              ? 'border-[var(--studio-brass)] bg-[var(--studio-brass-soft)] text-[var(--studio-ink)]'
                              : clozeActif === i
                                ? 'border-[var(--studio-emerald)] bg-[var(--studio-surface)] text-[var(--studio-emerald)] ring-2 ring-emerald-500/25'
                                : 'border-dashed border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)] text-[var(--studio-ink-muted)]'
                        }`}
                      >
                        {mot ? (
                          <span className={estFloute ? 'select-none blur-[5px]' : ''}>
                            <ScientificText text={mot} />
                          </span>
                        ) : (
                          <span>
                            (<BdiLtr>{`${i + 1}`}</BdiLtr>) ____
                          </span>
                        )}
                      </button>
                    )}
                  </span>
                );
              })}
            </article>

            {clozeOk && (
              <div className="space-y-2.5">
                <div
                  role="status"
                  data-testid="ts-cloze-ok"
                  className="rounded-xl border border-[var(--studio-success-border)] bg-[var(--studio-success-bg)] px-3.5 py-2.5 text-xs font-extrabold text-[var(--studio-success-ink)]"
                >
                  ✓ النصّ العلمي مكتمل بالكلمات المفتاحية! اختبر ذاكرتك قبل الورقة:
                </div>

                {/* زرّ وضع الورقة البيضاء (التمويه) */}
                <button
                  type="button"
                  data-testid="ts-blur-toggle-btn"
                  onClick={() => {
                    sonClic();
                    setModeFlou((v) => !v);
                    setRevelesFlou({});
                  }}
                  className="studio-btn-quiet w-full min-h-[44px] justify-center px-4 text-xs font-black"
                >
                  {modeFlou ? 'أظهر كلّ الكلمات المفتاحية' : 'أخفِ الكلمات المفتاحية (وضع الورقة البيضاء)'}
                </button>
                {modeFlou && (
                  <p className="text-center text-[11px] font-bold text-[var(--studio-ink-muted)]">
                    سمّع كلّ كلمة في ذهنك ثمّ المسها لكشفها والتأكّد.
                  </p>
                )}
              </div>
            )}

            {clozeErr && !clozeOk && (
              <p
                role="alert"
                data-testid="ts-cloze-err"
                className="rounded-xl border border-[var(--studio-danger-border)] bg-[var(--studio-danger-bg)] px-3.5 py-2.5 text-xs font-bold text-[var(--studio-danger-ink)]"
              >
                ✕ <ScientificText text={clozeErr} />
              </p>
            )}

            {!clozeOk && (
              <div data-testid="ts-cloze-bank" className="flex flex-wrap gap-1.5">
                {banqueCloze.map((mot, idx) => {
                  const utilise = Object.values(clozeRemplis).includes(mot);
                  if (utilise) return null;
                  return (
                    <button
                      key={mot}
                      type="button"
                      data-testid={`ts-cloze-word-${idx}`}
                      onClick={() => {
                        sonClic();
                        setClozeErr(null);
                        const next = { ...clozeRemplis, [clozeActif]: mot };
                        setClozeRemplis(next);
                        const prochainVide = texte.clozeBonnes.findIndex((_, i) => !next[i]);
                        if (prochainVide !== -1) setClozeActif(prochainVide);
                      }}
                      className="min-h-[40px] rounded-xl border border-[var(--studio-border-strong)] bg-[var(--studio-surface)] px-3 py-1.5 text-xs font-extrabold text-[var(--studio-ink)] transition hover:border-[var(--studio-emerald)] active:scale-[0.98]"
                    >
                      <ScientificText text={mot} />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ═══ الخطوة 3: تحديد نوع المخطّط المطلوب (تفسيري / وظيفي / تحصيلي) ═══ */}
        {etape === 'schema_format' && (
          <div data-testid="ts-step-format" className="space-y-3">
            <article className="studio-card studio-enter space-y-2 p-4">
              <span className="text-xs font-bold text-[var(--studio-ink-muted)]">
                {schema.uniteLabel}
              </span>
              <h2 className="font-naskh text-base font-black leading-relaxed text-[var(--studio-ink)]">
                <ScientificText text={schema.verrouFormat.consigneBac} />
              </h2>
              <p className="text-xs font-semibold text-[var(--studio-ink-muted)]">
                أيّ نوع من المخطّطات تفرضه هذه التعليمة الوزارية؟
              </p>
            </article>

            <div className="space-y-2" role="radiogroup" aria-label="نوع المخطّط المطلوب">
              {schema.verrouFormat.options.map((opt) => {
                const estSel = formatSel === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={estSel}
                    disabled={formatOk}
                    data-testid={`ts-format-opt-${opt.id}`}
                    onClick={() => {
                      sonClic();
                      setFormatSel(opt.id);
                      setFormatErr(null);
                    }}
                    className={`w-full rounded-xl border px-3.5 py-3 text-right transition ${
                      formatOk && opt.id === schema.verrouFormat.bonneId
                        ? 'border-[var(--studio-success-border)] bg-[var(--studio-success-bg)] text-[var(--studio-success-ink)]'
                        : estSel
                          ? 'border-[var(--studio-brass)] bg-[var(--studio-brass-soft)] text-[var(--studio-ink)] ring-1 ring-[var(--studio-brass-border)]'
                          : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)] text-[var(--studio-ink)]'
                    }`}
                  >
                    <div className="font-naskh text-sm font-black">{opt.label}</div>
                    <div className="mt-0.5 text-xs font-medium text-[var(--studio-ink-muted)]">
                      {opt.desc}
                    </div>
                  </button>
                );
              })}
            </div>

            {formatErr && !formatOk && (
              <p
                role="alert"
                data-testid="ts-format-err"
                className="rounded-xl border border-[var(--studio-danger-border)] bg-[var(--studio-danger-bg)] px-3.5 py-2.5 text-xs font-bold text-[var(--studio-danger-ink)]"
              >
                ✕ <ScientificText text={formatErr} />
              </p>
            )}
            {formatOk && (
              <p
                role="status"
                data-testid="ts-format-ok"
                className="rounded-xl border border-[var(--studio-success-border)] bg-[var(--studio-success-bg)] px-3.5 py-2.5 text-xs font-extrabold text-[var(--studio-success-ink)]"
              >
                ✓ مضبوط · <ScientificText text={schema.verrouFormat.whyAr} />
              </p>
            )}
          </div>
        )}

        {/* ═══ الخطوة 4: مرآة الشاهد / المبيد بالقفل المزدوج (خانات + مفاتيح الأسهم → / + / ✕) ═══ */}
        {etape === 'schema_miroir' && (
          <div data-testid="ts-step-miroir" className="space-y-3">
            <div className="space-y-0.5 px-1">
              <p className="font-naskh text-sm font-black text-[var(--studio-ink)]">
                <ScientificText text={schema.miroirTitre} />
              </p>
              <p className="text-[11px] font-bold text-[var(--studio-ink-muted)]">
                {schema.miroirConsigne}
              </p>
            </div>

            {/* عمودان متقابلان (شاهد | مبيد) مع مفاتيح الأسهم القابلة للنقر */}
            <div data-testid="ts-miroir-grid" className="grid grid-cols-2 gap-2">
              {schema.branches.map((br) => {
                const indexCoupe = br.noeuds.findIndex((n) => n.coupeAval);
                const estCoupeValidee =
                  miroirOk && indexCoupe >= 0 && fleches[br.noeuds[indexCoupe].id] === '✕';

                return (
                  <div
                    key={br.id}
                    data-testid={`ts-miroir-branch-${br.id}`}
                    className="flex flex-col rounded-2xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/60 p-2"
                  >
                    <div
                      className={`mb-2 rounded-lg border px-2 py-1 text-center text-[11px] font-black leading-tight ${
                        br.ton === 'emerald'
                          ? 'border-[var(--studio-success-border)] bg-[var(--studio-success-bg)] text-[var(--studio-success-ink)]'
                          : 'border-[var(--studio-danger-border)] bg-[var(--studio-danger-bg)] text-[var(--studio-danger-ink)]'
                      }`}
                    >
                      <ScientificText text={br.titre} />
                    </div>

                    <div className="flex flex-col items-center gap-1">
                      {br.noeuds.map((n, idx) => {
                        const estNoeudInhibe = estCoupeValidee && Boolean(n.coupeAval);
                        const enAvalCoupe = estCoupeValidee && idx >= indexCoupe;
                        const valeurSlot = miroirRemplis[n.id];
                        const valFleche = fleches[n.id] ?? '؟';

                        return (
                          <div key={n.id} className="flex w-full flex-col items-center">
                            {idx > 0 && n.flecheAttendue ? (
                              <button
                                type="button"
                                disabled={miroirOk}
                                data-testid={`ts-arrow-${n.id}`}
                                data-arrow={valFleche}
                                aria-label={n.flecheLabel ?? 'اختر نوع السهم'}
                                onClick={() => {
                                  sonClic();
                                  setMiroirErr(null);
                                  setFleches((prev) => ({
                                    ...prev,
                                    [n.id]: flecheSuivante(prev[n.id] ?? '؟'),
                                  }));
                                }}
                                className={`my-1 min-h-[30px] rounded-full border px-2.5 py-0.5 text-[11px] font-black transition active:scale-[0.96] ${
                                  miroirOk && (valFleche === '✕' || enAvalCoupe)
                                    ? 'border-[var(--studio-danger-border)] bg-[var(--studio-danger-bg)] text-[var(--studio-danger-ink)]'
                                    : miroirOk
                                      ? 'border-[var(--studio-success-border)] bg-[var(--studio-success-bg)] text-[var(--studio-success-ink)]'
                                      : valFleche !== '؟'
                                        ? 'border-[var(--studio-brass)] bg-[var(--studio-brass-soft)] text-[var(--studio-ink)]'
                                        : 'border-dashed border-[var(--studio-border-strong)] bg-[var(--studio-surface)] text-[var(--studio-ink-muted)]'
                                }`}
                              >
                                {libelleFleche(valFleche)}
                              </button>
                            ) : idx > 0 ? (
                              <span
                                aria-hidden="true"
                                className={`my-0.5 text-xs font-black ${
                                  enAvalCoupe
                                    ? 'text-[var(--studio-danger-ink)]'
                                    : 'text-[var(--studio-ink-muted)]'
                                }`}
                              >
                                ↓
                              </span>
                            ) : null}

                            {n.bonne ? (
                              <button
                                type="button"
                                disabled={miroirOk}
                                data-testid={`ts-miroir-slot-${n.id}`}
                                data-blocked-downstream={enAvalCoupe ? 'true' : 'false'}
                                data-inhibited={estNoeudInhibe ? 'true' : 'false'}
                                onClick={() => {
                                  sonClic();
                                  setMiroirErr(null);
                                  if (valeurSlot) {
                                    setMiroirRemplis((prev) => {
                                      const next = { ...prev };
                                      delete next[n.id];
                                      return next;
                                    });
                                  }
                                  setMiroirSlotActif(n.id);
                                }}
                                className={`min-h-[40px] w-full rounded-xl border px-2 py-1.5 text-center text-[11px] font-extrabold leading-snug transition ${
                                  estNoeudInhibe
                                    ? 'border-dashed border-[var(--studio-danger-border)] bg-[var(--studio-danger-bg)] text-[var(--studio-danger-ink)] line-through decoration-2'
                                    : enAvalCoupe
                                      ? 'border-dashed border-[var(--studio-danger-border)] bg-[var(--studio-danger-bg)] text-[var(--studio-danger-ink)]'
                                      : miroirOk
                                        ? 'border-[var(--studio-success-border)] bg-[var(--studio-success-bg)] text-[var(--studio-success-ink)]'
                                        : valeurSlot
                                          ? 'border-[var(--studio-brass)] bg-[var(--studio-brass-soft)] text-[var(--studio-ink)]'
                                          : miroirSlotActif === n.id
                                            ? 'border-[var(--studio-emerald)] bg-[var(--studio-surface)] text-[var(--studio-emerald)] ring-2 ring-emerald-500/25'
                                            : 'border-dashed border-[var(--studio-border-strong)] bg-[var(--studio-surface)] text-[var(--studio-ink-muted)]'
                                }`}
                              >
                                {valeurSlot ? <TexteMiroir text={valeurSlot} /> : '؟ اختر بطاقة'}
                              </button>
                            ) : (
                              <div
                                data-testid={`ts-miroir-fixed-${n.id}`}
                                data-blocked-downstream={enAvalCoupe ? 'true' : 'false'}
                                className={`w-full rounded-xl border px-2 py-1.5 text-center text-[11px] font-bold leading-snug ${
                                  enAvalCoupe
                                    ? 'border-dashed border-[var(--studio-danger-border)] bg-[var(--studio-danger-bg)] text-[var(--studio-danger-ink)]'
                                    : 'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink)]'
                                }`}
                              >
                                <TexteMiroir text={n.fixe ?? ''} />
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {miroirErr && !miroirOk && (
              <p
                role="alert"
                data-testid="ts-miroir-err"
                className="rounded-xl border border-[var(--studio-danger-border)] bg-[var(--studio-danger-bg)] px-3.5 py-2.5 text-xs font-bold text-[var(--studio-danger-ink)]"
              >
                ✕ <ScientificText text={miroirErr} />
              </p>
            )}

            {miroirOk && (
              <p
                role="status"
                data-testid="ts-miroir-ok"
                className="rounded-xl border border-[var(--studio-success-border)] bg-[var(--studio-success-bg)] px-3.5 py-2.5 text-xs font-extrabold text-[var(--studio-success-ink)]"
              >
                ✓ مخطّط تحصيلي متقن! لاحظ كيف شطب مفتاح (✕ تثبيط) «نقل الإلكترونات إلى QB» فأدّى (→) إلى ارتفاع التألّق وتوقّف حلقة كالفن.
              </p>
            )}

            {!miroirOk && (
              <div data-testid="ts-miroir-bank" className="flex flex-wrap gap-1.5">
                {banqueMiroir.map((mot, idx) => {
                  const utilise = Object.values(miroirRemplis).includes(mot);
                  if (utilise) return null;
                  return (
                    <button
                      key={mot}
                      type="button"
                      data-testid={`ts-miroir-word-${idx}`}
                      onClick={() => {
                        sonClic();
                        setMiroirErr(null);
                        const cible =
                          miroirSlotActif && !miroirRemplis[miroirSlotActif]
                            ? miroirSlotActif
                            : slotsMiroir.find((s) => !miroirRemplis[s.id])?.id;
                        if (!cible) return;
                        const next = { ...miroirRemplis, [cible]: mot };
                        setMiroirRemplis(next);
                        const suivant = slotsMiroir.find((s) => !next[s.id]);
                        if (suivant) setMiroirSlotActif(suivant.id);
                      }}
                      className="min-h-[38px] rounded-xl border border-[var(--studio-border-strong)] bg-[var(--studio-surface)] px-2.5 py-1.5 text-xs font-extrabold text-[var(--studio-ink)] transition hover:border-[var(--studio-emerald)] active:scale-[0.98]"
                    >
                      <TexteMiroir text={mot} />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </FocusShell>
  );
}
