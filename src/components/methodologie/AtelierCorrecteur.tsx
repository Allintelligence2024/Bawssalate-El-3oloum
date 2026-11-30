// الورشة 3: عين المصحّح — 11 نسخة تلاميذ تغطّي كل الوحدات الـ 11 لاكتشاف الأخطاء الأربعة الكلاسيكية
import { useMemo, useState } from 'react';
import {
  COPIES_CORRECTEUR,
  LIBELLES_FAUTES,
  type CopieCorrecteur,
} from '../../data/methodologie/laboReponse';
import { evaluerClauseCorrecteur } from '../../data/methodologie/laboReponseLogique';
import { nb } from '../../utils/dates';
import { sonFaux, sonJuste } from '../../utils/son';

interface Props {
  copiesFaites: readonly string[];
  onCopieTerminee: (copie: CopieCorrecteur, fauxPositifs: number) => void;
  onFauteCarnet?: (f: { contexte: string; enonce: string; donne: string; diagnostic: string }) => void;
}

function domaineDeUnite(uniteId: string): 1 | 2 | 3 {
  const num = Number(uniteId.replace('u', ''));
  if (num <= 5) return 1;
  if (num <= 8) return 2;
  return 3;
}

export default function AtelierCorrecteur({ copiesFaites, onCopieTerminee, onFauteCarnet }: Props) {
  const [domaineFiltre, setDomaineFiltre] = useState<0 | 1 | 2 | 3>(0);
  const [copieId, setCopieId] = useState<string | null>(null);
  const [fautesTrouvees, setFautesTrouvees] = useState<string[]>([]);
  const [fauxPositifs, setFauxPositifs] = useState(0);
  const [clauseActiveId, setClauseActiveId] = useState<string | null>(null);
  const [termine, setTermine] = useState(false);

  const copie = useMemo(
    () => COPIES_CORRECTEUR.find((c) => c.id === copieId) ?? null,
    [copieId],
  );

  const copiesFiltrees = useMemo(
    () =>
      domaineFiltre === 0
        ? COPIES_CORRECTEUR
        : COPIES_CORRECTEUR.filter((c) => domaineDeUnite(c.uniteId) === domaineFiltre),
    [domaineFiltre],
  );

  function ouvrirCopie(id: string) {
    setCopieId(id);
    setFautesTrouvees([]);
    setFauxPositifs(0);
    setClauseActiveId(null);
    setTermine(false);
    if (typeof window !== 'undefined' && window.scrollY > 0) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function cliquerClause(id: string) {
    if (!copie || termine) return;
    const res = evaluerClauseCorrecteur(copie, id, fautesTrouvees);
    setClauseActiveId(id);

    if (res.statut === 'deja') return;

    if (res.statut === 'faute_trouvee') {
      sonJuste();
      setFautesTrouvees(res.fautesApres);
      if (res.termine) {
        setTermine(true);
        onCopieTerminee(copie, fauxPositifs);
      }
    } else {
      sonFaux();
      setFauxPositifs((n) => n + 1);
      const cl = copie.clauses.find((c) => c.id === id);
      if (cl) {
        onFauteCarnet?.({
          contexte: `عين المصحّح · ${copie.titre}`,
          enonce: copie.consigne,
          donne: cl.texte,
          diagnostic: cl.raisonSaine ?? 'هذه العبارة سليمة وتحفظ النقطة.',
        });
      }
    }
  }

  // ───────── فهرس النسخ الـ 11 (نسخة لكل وحدة) ─────────
  if (!copie) {
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="oeil">الورشة 3 · ضع نفسك مكان المصحّح (11 وحدة)</p>
            <h2 className="titre-1 mt-0.5">اختر نسخة تلميذ للتشريح</h2>
          </div>
          <span className="tnum text-xs font-extrabold text-forest">
            صحّحت {nb(copiesFaites.length)} / {nb(COPIES_CORRECTEUR.length)} نسخ
          </span>
        </div>

        <p className="text-sm leading-relaxed text-ink-soft">
          نسخة تلميذ لكل وحدة من الوحدات الإحدى عشرة — في كل نسخة <strong className="text-ink">4 عبارات خاطئة</strong> تضيّع النقاط (حشو بلا
          أرقام، إسقاط درس بلا سند، لغة غير علمية، استنتاج متسرّع) و
          <strong className="text-ink"> عبارتان سليمتان</strong>. انقر على الأخطاء فقط!
        </p>

        {/* شريط التصفية حسب المجال */}
        <div className="flex flex-wrap gap-1.5 rounded-xl bg-sage-soft/60 p-1.5" role="group" aria-label="تصفية النسخ حسب المجال">
          {[
            { id: 0 as const, label: `كل الوحدات (${nb(COPIES_CORRECTEUR.length)})` },
            { id: 1 as const, label: 'المجال 1 (و1–و5)' },
            { id: 2 as const, label: 'المجال 2 (و6–و8)' },
            { id: 3 as const, label: 'المجال 3 (و9–و11)' },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setDomaineFiltre(f.id)}
              className={`min-h-[38px] rounded-lg px-3 text-xs font-bold transition ${
                domaineFiltre === f.id
                  ? 'bg-paper text-forest shadow-sm'
                  : 'text-ink-soft hover:text-ink'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {copiesFiltrees.map((c) => {
            const fait = copiesFaites.includes(c.id);
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => ouvrirCopie(c.id)}
                className={`carte flex flex-col justify-between p-4 text-right transition hover:border-forest ${
                  fait ? 'border-forest/40 bg-sage-soft/25' : ''
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-mute">{c.uniteLabel}</p>
                    <h3 className="font-naskh mt-1 text-base font-extrabold leading-snug text-ink">
                      {c.titre}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-ink-soft">
                      {c.consigne}
                    </p>
                  </div>
                  <img
                    src={c.image}
                    alt=""
                    loading="lazy"
                    className="fond-schema-clair h-14 w-16 shrink-0 rounded-xl border border-line object-contain p-1"
                  />
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-line/70 pt-2.5 text-xs font-extrabold">
                  <span className={fait ? 'text-forest' : 'text-mute'}>
                    {fait ? 'نسخة مصحّحة ✓' : '4 أخطاء لاكتشافها'}
                  </span>
                  <span className="text-forest">ابدأ التصحيح ←</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // ───────── طاولة التصحيح التفاعلية ─────────
  const totalFautes = copie.clauses.filter((c) => c.fautive).length;
  const clauseActive = copie.clauses.find((c) => c.id === clauseActiveId) ?? null;
  const idx = COPIES_CORRECTEUR.findIndex((c) => c.id === copie.id);
  const suivante = COPIES_CORRECTEUR[(idx + 1) % COPIES_CORRECTEUR.length];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setCopieId(null)}
          className="min-h-[38px] rounded-xl border border-line bg-paper px-3.5 text-xs font-bold text-ink hover:border-forest"
        >
          → جميع النسخ ({nb(COPIES_CORRECTEUR.length)})
        </button>
        <div className="tnum text-xs font-extrabold">
          <span className="text-forest">
            اكتشفت {nb(fautesTrouvees.length)} / {nb(totalFautes)} أخطاء
          </span>
          {fauxPositifs > 0 && (
            <>
              <span className="text-mute" aria-hidden="true"> · </span>
              <span className="text-honey-ink">وسوم سليمة: {nb(fauxPositifs)}</span>
            </>
          )}
        </div>
      </div>

      {/* السند والتعليمة */}
      <section className="carte p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <div className="min-w-0 flex-1">
            <p className="oeil">{copie.uniteLabel} · عين المصحّح</p>
            <h2 className="titre-1 mt-1">{copie.titre}</h2>
            <p className="mt-2 text-sm font-bold leading-relaxed text-ink">
              التعليمة: {copie.consigne}
            </p>
            <p className="mt-2 rounded-xl border border-line bg-cream/70 p-3 text-xs leading-relaxed text-ink-soft">
              <strong className="text-ink">السند المعطى: </strong>
              {copie.snd}
            </p>
          </div>
          <img
            src={copie.image}
            alt={copie.titre}
            className="fond-schema-clair h-28 w-full shrink-0 rounded-xl border border-line object-contain p-1.5 sm:h-32 sm:w-36"
          />
        </div>
      </section>

      {/* ورقة إجابة التلميذ (6 عبارات قابلة للنقر) */}
      <section className="carte p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="oeil">ورقة تلميذ · انقر على العبارات التي تضيّع النقاط</p>
          <span className="text-xs font-bold text-mute">تجنّب النقر على العبارات السليمة</span>
        </div>

        <div className="mt-4 space-y-2.5">
          {copie.clauses.map((cl, i) => {
            const trouvee = fautesTrouvees.includes(cl.id);
            const estSaineSelectionnee = !cl.fautive && clauseActiveId === cl.id;
            const infoType = cl.type ? LIBELLES_FAUTES[cl.type] : null;

            return (
              <button
                key={cl.id}
                type="button"
                onClick={() => cliquerClause(cl.id)}
                disabled={termine && !trouvee}
                className={`w-full rounded-xl border px-4 py-3.5 text-right transition ${
                  trouvee
                    ? 'border-clay/60 bg-clay-soft/80 text-ink'
                    : estSaineSelectionnee
                      ? 'border-forest bg-sage-soft text-ink'
                      : 'border-line bg-paper text-ink hover:border-forest hover:bg-sage-soft/30'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm leading-relaxed">
                    <span className="tnum ml-1.5 text-xs font-extrabold text-mute">{nb(i + 1)}.</span>
                    {cl.texte}
                  </p>
                  {trouvee && infoType && (
                    <span className="shrink-0 text-xs font-extrabold text-clay">
                      {infoType.titre}
                    </span>
                  )}
                  {estSaineSelectionnee && (
                    <span className="shrink-0 text-xs font-extrabold text-forest">
                      عبارة سليمة
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* تشخيص العبارة المنقورة */}
        {clauseActive && !termine && (
          <div
            role="status"
            className={`mt-4 rounded-xl border p-4 ${
              clauseActive.fautive
                ? 'border-clay/40 bg-clay-soft'
                : 'border-forest/30 bg-sage-soft'
            }`}
          >
            {clauseActive.fautive ? (
              <>
                <p className="text-xs font-extrabold text-clay">
                  خطأ منهجي مكتشف · {clauseActive.type ? LIBELLES_FAUTES[clauseActive.type].titre : ''} ·{' '}
                  {clauseActive.type ? LIBELLES_FAUTES[clauseActive.type].critere : ''}
                </p>
                <p className="mt-1 text-sm leading-relaxed text-ink">{clauseActive.diagnostic}</p>
              </>
            ) : (
              <>
                <p className="text-xs font-extrabold text-forest">عبارة سليمة · تحفظ النقطة</p>
                <p className="mt-1 text-sm leading-relaxed text-ink">{clauseActive.raisonSaine}</p>
              </>
            )}
          </div>
        )}

        {/* فتح الجواب النموذجي عند كشف الأخطاء الأربعة */}
        {termine && (
          <div className="mt-5 space-y-4 rounded-xl border border-forest/35 bg-sage-soft p-4 sm:p-5">
            <div>
              <p className="text-xs font-extrabold text-forest">
                أحسنت · اكتشفت الأخطاء الأربعة! إليك الجواب النموذجي الصافي:
              </p>
              <p className="mt-2 rounded-xl border border-line bg-paper p-3.5 text-sm leading-loose text-ink">
                {copie.modeleComplet}
              </p>
              <p className="mt-2.5 text-xs font-bold leading-relaxed text-ink-soft">
                القاعدة الذهبية: {copie.leconCle}
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => ouvrirCopie(suivante.id)}
                className="btn btn-primary min-h-[44px] flex-1 text-sm"
              >
                النسخة التالية: {suivante.titre}
              </button>
              <button
                type="button"
                onClick={() => ouvrirCopie(copie.id)}
                className="btn btn-ghost min-h-[44px] text-sm"
              >
                إعادة التشريح
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
