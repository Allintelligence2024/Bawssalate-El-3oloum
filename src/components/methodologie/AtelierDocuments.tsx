// الورشة 2: مختبر الوثائق وبناء الجواب — 16 حالة تغطّي كل الوحدات الـ 11
// خطوة 1: فحص وثيقة .webp حقيقية (أو منحنى/جدول كمي) + تحقق فعلي من اختيار الدليل
// خطوة 2: بناء الجواب النموذجي بالفراغات (Cloze) مع متابعة شبكة التنقيط (سند · تحليل · ربط · استنتاج)
import { useMemo, useState, type ReactNode } from 'react';
import {
  CAS_DOCUMENTS,
  type CasDocument,
  type CritereBareme,
} from '../../data/methodologie/laboReponse';
import {
  melangerOptionsDeterministe,
  validerBlancCloze,
  validerZoneDocument,
} from '../../data/methodologie/laboReponseLogique';
import { nb } from '../../utils/dates';
import { sonFaux, sonJuste } from '../../utils/son';
import VisuelDocument from './VisuelDocument';

interface Props {
  documentsFaits: readonly string[];
  onDocumentTermine: (cas: CasDocument, erreursTotales: number) => void;
  onFauteCarnet?: (f: { contexte: string; enonce: string; donne: string; diagnostic: string }) => void;
}

const CRITERES_ORDRE: CritereBareme[] = ['سند', 'تحليل', 'ربط', 'استنتاج'];
const TOUTES_UNITES = [
  { id: 'u1', court: 'و1' },
  { id: 'u2', court: 'و2' },
  { id: 'u3', court: 'و3' },
  { id: 'u4', court: 'و4' },
  { id: 'u5', court: 'و5' },
  { id: 'u6', court: 'و6' },
  { id: 'u7', court: 'و7' },
  { id: 'u8', court: 'و8' },
  { id: 'u9', court: 'و9' },
  { id: 'u10', court: 'و10' },
  { id: 'u11', court: 'و11' },
] as const;

function rendreGabarit(
  gabarit: string,
  blancs: CasDocument['etapesCloze'][number]['blancs'],
  remplis: number,
  actif: boolean,
): ReactNode[] {
  return gabarit.split(/(\{b\d+\})/g).map((part, idx) => {
    const m = /^\{b(\d+)\}$/.exec(part);
    if (!m) return <span key={idx}>{part}</span>;
    const n = Number(m[1]);
    if (n < remplis) {
      return (
        <strong key={idx} className="mx-0.5 rounded bg-sage px-1.5 py-0.5 font-extrabold text-forest-deep">
          {blancs[n].correct}
        </strong>
      );
    }
    if (actif && n === remplis) {
      return (
        <span
          key={idx}
          className="mx-0.5 inline-block rounded border border-dashed border-honey bg-honey-soft px-2 py-0.5 font-extrabold text-honey-ink"
        >
          …؟
        </span>
      );
    }
    return (
      <span key={idx} className="mx-0.5 text-mute">
        ………
      </span>
    );
  });
}

export default function AtelierDocuments({ documentsFaits, onDocumentTermine, onFauteCarnet }: Props) {
  const [domaineFiltre, setDomaineFiltre] = useState<0 | 1 | 2 | 3>(0);
  const [uniteFiltre, setUniteFiltre] = useState<string>('all');
  const [casActifId, setCasActifId] = useState<string | null>(null);

  // حالة الخطوة 1 (اختيار الدليل)
  const [zoneChoisie, setZoneChoisie] = useState<number | null>(null);
  const [preuveValidee, setPreuveValidee] = useState(false);
  const [indiceZone, setIndiceZone] = useState<string | null>(null);

  // حالة الخطوة 2 (بناء الجواب بالفراغات Cloze)
  const [etapeIdx, setEtapeIdx] = useState(0);
  const [blancIdx, setBlancIdx] = useState(0);
  const [erreurCloze, setErreurCloze] = useState<string | null>(null);
  const [nbErreurs, setNbErreurs] = useState(0);
  const [casTermine, setCasTermine] = useState(false);

  const casActif = useMemo(
    () => CAS_DOCUMENTS.find((c) => c.id === casActifId) ?? null,
    [casActifId],
  );

  const casFiltres = useMemo(() => {
    if (uniteFiltre !== 'all') {
      return CAS_DOCUMENTS.filter((c) => c.uniteId === uniteFiltre);
    }
    return domaineFiltre === 0
      ? CAS_DOCUMENTS
      : CAS_DOCUMENTS.filter((c) => c.domaine === domaineFiltre);
  }, [domaineFiltre, uniteFiltre]);

  function ouvrirCas(id: string) {
    setCasActifId(id);
    setZoneChoisie(null);
    setPreuveValidee(false);
    setIndiceZone(null);
    setEtapeIdx(0);
    setBlancIdx(0);
    setErreurCloze(null);
    setNbErreurs(0);
    setCasTermine(false);
    if (typeof window !== 'undefined' && window.scrollY > 0) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function verifierZone(i: number) {
    if (!casActif || preuveValidee) return;
    setZoneChoisie(i);
    const res = validerZoneDocument(casActif, i);
    if (res.ok) {
      sonJuste();
      setPreuveValidee(true);
      setIndiceZone(null);
    } else {
      sonFaux();
      setNbErreurs((n) => n + 1);
      setIndiceZone(res.feedback);
      onFauteCarnet?.({
        contexte: `مختبر الوثائق · ${casActif.titre}`,
        enonce: casActif.questionPreuve,
        donne: casActif.zones[i],
        diagnostic: res.feedback,
      });
    }
  }

  const etapeCourante = casActif?.etapesCloze[etapeIdx];
  const blancCourant = etapeCourante?.blancs[blancIdx];

  const optionsCloze = useMemo(() => {
    if (!blancCourant || !casActif) return null;
    const seed = casActif.id.length + etapeIdx * 5 + blancIdx * 3 + 1;
    return melangerOptionsDeterministe(blancCourant.options, seed);
  }, [blancCourant, casActif, etapeIdx, blancIdx]);

  function choisirMotCloze(mot: string) {
    if (!casActif || !etapeCourante || !blancCourant || casTermine) return;
    const res = validerBlancCloze(blancCourant, mot);
    if (!res.ok) {
      sonFaux();
      setNbErreurs((n) => n + 1);
      setErreurCloze(res.diagnostic);
      onFauteCarnet?.({
        contexte: `بناء الجواب · ${casActif.titre}`,
        enonce: etapeCourante.label,
        donne: mot,
        diagnostic: res.diagnostic,
      });
      return;
    }

    sonJuste();
    setErreurCloze(null);

    if (blancIdx + 1 < etapeCourante.blancs.length) {
      setBlancIdx((b) => b + 1);
      return;
    }

    if (etapeIdx + 1 < casActif.etapesCloze.length) {
      setEtapeIdx((e) => e + 1);
      setBlancIdx(0);
      return;
    }

    // اكتملت كل الخطوات!
    setCasTermine(true);
    onDocumentTermine(casActif, nbErreurs);
  }

  // ───────── عرض الفهرس (قائمة الـ 16 حالة عبر الوحدات الـ 11) ─────────
  if (!casActif) {
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="oeil">الورشة 2 · تطبيق على وثائق حقيقية (11 وحدة)</p>
            <h2 className="titre-1 mt-0.5">اختر وثيقة للتدريب</h2>
          </div>
          <span className="tnum text-xs font-extrabold text-forest">
            أنجزت {nb(documentsFaits.length)} / {nb(CAS_DOCUMENTS.length)} حالة
          </span>
        </div>

        {/* شريط التصفية حسب المجال */}
        <div className="flex flex-wrap gap-1.5 rounded-xl bg-sage-soft/60 p-1.5" role="group" aria-label="تصفية حسب المجال">
          {[
            { id: 0 as const, label: `الكل (${nb(CAS_DOCUMENTS.length)})` },
            { id: 1 as const, label: 'المجال 1 · البروتينات والمناعة والعصبي' },
            { id: 2 as const, label: 'المجال 2 · التحولات الطاقوية' },
            { id: 3 as const, label: 'المجال 3 · التكتونية' },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => {
                setDomaineFiltre(f.id);
                setUniteFiltre('all');
              }}
              className={`min-h-[38px] rounded-lg px-3 text-xs font-bold transition ${
                uniteFiltre === 'all' && domaineFiltre === f.id
                  ? 'bg-paper text-forest shadow-sm'
                  : 'text-ink-soft hover:text-ink'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* شريط الوصول المباشر إلى أي وحدة (و1 – و11) */}
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="اختيار الوحدة">
          <button
            type="button"
            onClick={() => {
              setUniteFiltre('all');
              setDomaineFiltre(0);
            }}
            className={`min-h-[34px] rounded-lg border px-2.5 text-xs font-bold transition ${
              uniteFiltre === 'all' && domaineFiltre === 0
                ? 'border-forest bg-forest text-on-primary'
                : 'border-line bg-paper text-ink-soft hover:border-forest hover:text-ink'
            }`}
          >
            كل الوحدات
          </button>
          {TOUTES_UNITES.map((u) => {
            const casDeUnite = CAS_DOCUMENTS.filter((c) => c.uniteId === u.id);
            const tousFaits = casDeUnite.length > 0 && casDeUnite.every((c) => documentsFaits.includes(c.id));
            const actif = uniteFiltre === u.id;
            return (
              <button
                key={u.id}
                type="button"
                onClick={() => {
                  setUniteFiltre(u.id);
                  setDomaineFiltre(0);
                }}
                className={`tnum min-h-[34px] rounded-lg border px-2.5 text-xs font-extrabold transition ${
                  actif
                    ? 'border-forest bg-forest text-on-primary'
                    : tousFaits
                      ? 'border-forest/40 bg-sage-soft/60 text-forest'
                      : 'border-line bg-paper text-ink-soft hover:border-forest hover:text-ink'
                }`}
              >
                {u.court}
                {tousFaits ? ' ✓' : ''}
              </button>
            );
          })}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {casFiltres.map((cas) => {
            const fait = documentsFaits.includes(cas.id);
            const thumb = cas.visuel.kind === 'image' ? cas.visuel.src : null;
            return (
              <button
                key={cas.id}
                type="button"
                onClick={() => ouvrirCas(cas.id)}
                className={`carte flex flex-col justify-between p-4 text-right transition hover:border-forest ${
                  fait ? 'border-forest/40 bg-sage-soft/25' : ''
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-mute">
                        <span>{cas.uniteLabel}</span>
                        <span aria-hidden="true"> · </span>
                        <span className="text-honey-ink">{cas.verbe}</span>
                      </p>
                      <h3 className="font-naskh mt-1 text-base font-extrabold leading-snug text-ink">
                        {cas.titre}
                      </h3>
                    </div>
                    {thumb ? (
                      <img
                        src={thumb}
                        alt=""
                        loading="lazy"
                        className="fond-schema-clair h-14 w-16 shrink-0 rounded-xl border border-line object-contain p-1"
                      />
                    ) : (
                      <div className="fond-schema-clair grid h-14 w-16 shrink-0 place-items-center rounded-xl border border-line text-[11px] font-extrabold text-[#225342]">
                        {cas.visuel.kind === 'courbe-enzyme' ? 'منحنى' : 'تسلسل'}
                      </div>
                    )}
                  </div>
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-ink-soft">
                    {cas.consigne}
                  </p>
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-line/70 pt-2.5 text-xs font-extrabold">
                  <span className={fait ? 'text-forest' : 'text-mute'}>
                    {fait ? 'مُنجَز' : `${nb(cas.etapesCloze.length)} خطوات بناء`}
                  </span>
                  <span className="text-forest">ابدأ التحليل ←</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // ───────── عرض التمرين النشط (خطوة 1 + خطوة 2) ─────────
  const indexGlobal = CAS_DOCUMENTS.findIndex((c) => c.id === casActif.id);
  const suivantCas = CAS_DOCUMENTS[(indexGlobal + 1) % CAS_DOCUMENTS.length];

  // المعايير الموجودة في هذه الحالة والتي أُنجزت
  const criteresValides = new Set<CritereBareme>();
  casActif.etapesCloze.forEach((et, idx) => {
    if (casTermine || idx < etapeIdx) criteresValides.add(et.critere);
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setCasActifId(null)}
          className="min-h-[38px] rounded-xl border border-line bg-paper px-3.5 text-xs font-bold text-ink hover:border-forest"
        >
          → جميع الوثائق ({nb(CAS_DOCUMENTS.length)})
        </button>
        <p className="text-xs font-bold text-mute">
          <span>{casActif.uniteLabel}</span>
          <span aria-hidden="true"> · </span>
          <span className="text-honey-ink">الفعل: {casActif.verbe}</span>
        </p>
      </div>

      {/* بطاقة الوثيقة والتعليمة */}
      <section className="carte p-5 sm:p-6">
        <p className="oeil">{casActif.documentTitre}</p>
        <h2 className="titre-1 mt-1">{casActif.titre}</h2>
        <p className="mt-2 rounded-xl border border-forest/20 bg-sage-soft/45 px-4 py-3 text-sm font-bold leading-relaxed text-ink">
          التعليمة: {casActif.consigne}
        </p>
        <p className="mt-2 text-xs leading-relaxed text-mute">{casActif.contexte}</p>

        <div className="mt-4">
          <VisuelDocument visuel={casActif.visuel} titreDocument={casActif.documentTitre} />
        </div>
      </section>

      {/* الخطوة 1: استخراج الدليل بالتحقق الفعلي */}
      <section className="carte p-5 sm:p-6">
        <div className="flex items-center justify-between gap-2">
          <p className="oeil">الخطوة 1 · استخراج الدليل من الوثيقة</p>
          <span className={`text-xs font-extrabold ${preuveValidee ? 'text-forest' : 'text-mute'}`}>
            {preuveValidee ? 'دليل مؤكَّد' : 'تحقّق أولًا'}
          </span>
        </div>
        <h3 className="font-naskh mt-1.5 text-base font-extrabold text-ink">
          {casActif.questionPreuve}
        </h3>

        <div className="mt-4 grid gap-2.5">
          {casActif.zones.map((zone, zi) => {
            const estSelectionnee = zoneChoisie === zi;
            const estBonne = preuveValidee && zi === casActif.correctZoneIndex;
            const estFausse = !preuveValidee && estSelectionnee && zi !== casActif.correctZoneIndex;
            return (
              <button
                key={zone}
                type="button"
                onClick={() => verifierZone(zi)}
                disabled={preuveValidee}
                className={`min-h-[48px] w-full rounded-xl border px-4 py-3 text-right text-sm font-bold leading-relaxed transition ${
                  estBonne
                    ? 'border-forest bg-sage text-forest-deep'
                    : estFausse
                      ? 'border-clay/60 bg-clay-soft text-clay'
                      : 'border-line bg-paper text-ink hover:border-forest hover:bg-sage-soft/35 disabled:opacity-65'
                }`}
              >
                {zone}
              </button>
            );
          })}
        </div>

        {indiceZone && !preuveValidee && (
          <div role="alert" className="mt-3 rounded-xl border border-clay/40 bg-clay-soft p-3.5">
            <p className="text-xs font-extrabold text-clay">راجِع الوثيقة مجددًا</p>
            <p className="mt-1 text-sm leading-relaxed text-ink">{indiceZone}</p>
          </div>
        )}

        {preuveValidee && (
          <div className="mt-3 rounded-xl border border-forest/30 bg-sage-soft p-3.5">
            <p className="text-xs font-extrabold text-forest">دليل صحيح</p>
            <p className="mt-1 text-sm leading-relaxed text-ink">{casActif.preuveConfirmee}</p>
          </div>
        )}
      </section>

      {/* الخطوة 2: بناء الجواب النموذجي بالفراغات (لا تفتح إلا بعد التحقق من الدليل!) */}
      {preuveValidee && (
        <section className="carte p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="oeil">الخطوة 2 · بناء الجواب النموذجي</p>
              <h3 className="font-naskh mt-0.5 text-base font-extrabold text-ink">
                أكمل الفراغات بالمصطلح العلمي الدقيق
              </h3>
            </div>
            {/* شبكة التنقيط الحيّة */}
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
              {CRITERES_ORDRE.filter((cr) => casActif.etapesCloze.some((e) => e.critere === cr)).map((cr) => {
                const ok = criteresValides.has(cr);
                return (
                  <span
                    key={cr}
                    className={ok ? 'text-forest' : 'text-mute'}
                  >
                    {ok ? '✓' : '○'} {cr}
                  </span>
                );
              })}
            </div>
          </div>

          {/* نص الجواب الذي يُبنى سطرًا بسطر */}
          <div className="mt-4 space-y-3 rounded-xl border border-line bg-cream/60 p-4">
            {casActif.etapesCloze.map((etape, idx) => {
              const passee = casTermine || idx < etapeIdx;
              const active = !casTermine && idx === etapeIdx;
              if (!passee && !active) {
                return (
                  <p key={etape.label} className="text-xs text-mute">
                    {nb(idx + 1)}. {etape.label} (في الانتظار)
                  </p>
                );
              }
              return (
                <div key={etape.label} className="space-y-1">
                  <p className="text-[11px] font-extrabold text-forest">
                    {nb(idx + 1)}. {etape.label} · {etape.critere}
                  </p>
                  <p className="text-sm leading-loose text-ink">
                    {rendreGabarit(
                      etape.gabarit,
                      etape.blancs,
                      passee ? etape.blancs.length : blancIdx,
                      active,
                    )}
                  </p>
                </div>
              );
            })}
          </div>

          {/* اختيارات الفراغ الحالي */}
          {!casTermine && optionsCloze && (
            <div className="mt-4">
              <p className="text-xs font-bold text-mute">
                اختر العبارة الصحيحة للفراغ المعلَّم بـ «…؟»:
              </p>
              <div className="mt-2.5 grid gap-2 sm:grid-cols-3">
                {optionsCloze.options.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => choisirMotCloze(opt)}
                    className="min-h-[48px] rounded-xl border border-line bg-paper px-3.5 py-2.5 text-center text-sm font-bold text-ink transition hover:border-forest hover:bg-sage-soft/40"
                  >
                    {opt}
                  </button>
                ))}
              </div>

              {erreurCloze && (
                <div role="alert" className="mt-3 rounded-xl border border-clay/40 bg-clay-soft p-3.5">
                  <p className="text-xs font-extrabold text-clay">ملاحظة المصحّح</p>
                  <p className="mt-1 text-sm leading-relaxed text-ink">{erreurCloze}</p>
                </div>
              )}
            </div>
          )}

          {/* بطاقة الإنجاز النهائي */}
          {casTermine && (
            <div className="mt-5 space-y-4 rounded-xl border border-forest/30 bg-sage-soft p-4 sm:p-5">
              <div>
                <p className="text-xs font-extrabold text-forest">جواب نموذجي مكتمل</p>
                <p className="mt-1 text-xs leading-relaxed text-ink-soft">
                  <strong>فخّ شائع يجب تجنّبه:</strong> {casActif.erreurFrequente}
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => ouvrirCas(suivantCas.id)}
                  className="btn btn-primary min-h-[44px] flex-1 text-sm"
                >
                  الحالة التالية: {suivantCas.titre}
                </button>
                <button
                  type="button"
                  onClick={() => setCasActifId(null)}
                  className="btn btn-ghost min-h-[44px] text-sm"
                >
                  قائمة الوثائق
                </button>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
