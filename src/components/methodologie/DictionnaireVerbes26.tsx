// مختبر الأفعال الأدائية الـ 26 التطبيقي (منهجية البكالوريا الجزائرية — أ. كتفي 2023)
// 1) محلّل أيّ تعليمة بكالوريا فوريًا (X-Ray): الصق أو اكتب أي تعليمة ← خطّة الورقة الجاهزة فورًا
// 2) قاموس الـ 26 فعلًا القابل للبحث مع زر «جرّبها في المحلّل»
// 3) ثنائيات الخلط القاتل (5 مواجهات مباشرة + اختبار فلاش)

import { useMemo, useState } from 'react';
import {
  FAMILLES_VERBES,
  filtrerVerbes26,
  type FamilleVerbe,
} from '../../data/methodologie/kitfiMethodo';
import { DUOS_VERBES_PIEGES } from '../../data/methodologie/kitfiVague1';
import {
  analyserConsigneBac,
  EXEMPLES_CONSIGNES_XRAY,
} from '../../data/methodologie/analyseurConsigne';
import { nb } from '../../utils/dates';
import { sonClic, sonFaux, sonJuste } from '../../utils/son';

const LTR_FLEX = { direction: 'ltr' } as const;

function RatioLtr({ a, b, className = '' }: { a: number; b: number; className?: string }) {
  return (
    <span
      dir="ltr"
      style={LTR_FLEX}
      className={`tnum inline-flex flex-row items-center gap-1 ${className}`}
    >
      <span>{nb(a)}</span>
      <span>/</span>
      <span>{nb(b)}</span>
    </span>
  );
}

interface Props {
  duosReussis?: string[];
  onDuoReussi?: (id: string) => void;
}

type OngletDico = 'xray' | 'verbes26' | 'duos';

export default function DictionnaireVerbes26({
  duosReussis = [],
  onDuoReussi,
}: Props) {
  const [onglet, setOnglet] = useState<OngletDico>('xray');

  // حالة التبويب 1: محلّل أيّ تعليمة بكالوريا فوريًا (X-Ray)
  const [texteConsigne, setTexteConsigne] = useState<string>(EXEMPLES_CONSIGNES_XRAY[0].consigne);

  // حالة التبويب 2: قاموس الـ 26 فعلًا
  const [famille, setFamille] = useState<'tous' | FamilleVerbe>('tous');
  const [recherche, setRecherche] = useState('');
  const [ouvertId, setOuvertId] = useState<string>('v06');

  // حالة التبويب 3: ثنائيات الخلط القاتل
  const [idxDuo, setIdxDuo] = useState(0);
  const [choixDuo, setChoixDuo] = useState<string | null>(null);

  const analyseXray = useMemo(() => analyserConsigneBac(texteConsigne), [texteConsigne]);

  const verbes = useMemo(
    () => filtrerVerbes26(famille, recherche),
    [famille, recherche],
  );

  const duoActuel = DUOS_VERBES_PIEGES[idxDuo];
  const optDuoChoisie = choixDuo
    ? duoActuel.optionsFlash.find((o) => o.id === choixDuo) ?? null
    : null;

  function repondreDuo(optId: string) {
    if (choixDuo) return;
    setChoixDuo(optId);
    const opt = duoActuel.optionsFlash.find((o) => o.id === optId);
    if (opt?.estCorrect) {
      sonJuste();
      onDuoReussi?.(duoActuel.id);
    } else {
      sonFaux();
    }
  }

  function allerDuo(i: number) {
    sonClic();
    setIdxDuo(i);
    setChoixDuo(null);
  }

  function ouvrirDansXray(consigne: string) {
    sonClic();
    setTexteConsigne(consigne);
    setOnglet('xray');
  }

  return (
    <section
      className="space-y-4"
      aria-label="مختبر الأفعال الأدائية الـ 26 ومحلّل تعليمات البكالوريا"
      data-testid="dictionnaire-verbes-26"
    >
      {/* الترويسة ومبدّل التبويبات الثلاثة */}
      <div className="carte border-forest/25 bg-sage-soft/30 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-mute">
          <span>مختبر الأفعال الأدائية · منهجية أ. كتفي 2023</span>
          {onglet === 'duos' ? (
            <RatioLtr a={duosReussis.length} b={DUOS_VERBES_PIEGES.length} className="font-extrabold text-forest" />
          ) : (
            <span className="tnum font-extrabold text-forest">26 فعلًا أدائيًا</span>
          )}
        </div>

        <h2 className="font-naskh mt-1 text-lg font-extrabold text-ink sm:text-xl">
          مختبر الـ 26 فعلًا: محلّل التعليمة الفوري (X-Ray) + القاموس + الثنائيات
        </h2>

        <div
          className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3"
          role="tablist"
          aria-label="أقسام مختبر الأفعال الأدائية"
        >
          <button
            type="button"
            role="tab"
            aria-selected={onglet === 'xray'}
            onClick={() => {
              sonClic();
              setOnglet('xray');
            }}
            className={`min-h-[46px] rounded-xl border px-3 py-2 text-center text-xs font-extrabold transition ${
              onglet === 'xray'
                ? 'border-forest bg-forest text-on-primary shadow-sm'
                : 'border-line bg-paper text-ink-soft hover:border-forest/40 hover:text-ink'
            }`}
          >
            <span className="block">1. محلّل التعليمة (X-Ray)</span>
            <span
              className={`block text-[10.5px] font-bold ${
                onglet === 'xray' ? 'text-on-primary/85' : 'text-mute'
              }`}
            >
              اكتب أي تعليمة ← خطّتك فورًا
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={onglet === 'verbes26'}
            onClick={() => {
              sonClic();
              setOnglet('verbes26');
            }}
            className={`min-h-[46px] rounded-xl border px-3 py-2 text-center text-xs font-extrabold transition ${
              onglet === 'verbes26'
                ? 'border-forest bg-forest text-on-primary shadow-sm'
                : 'border-line bg-paper text-ink-soft hover:border-forest/40 hover:text-ink'
            }`}
          >
            <span className="block">2. قاموس الـ 26 فعلًا</span>
            <span
              className={`block text-[10.5px] font-bold ${
                onglet === 'verbes26' ? 'text-on-primary/85' : 'text-mute'
              }`}
            >
              بحث فوري + صيغة مضمونة
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={onglet === 'duos'}
            onClick={() => {
              sonClic();
              setOnglet('duos');
            }}
            className={`min-h-[46px] rounded-xl border px-3 py-2 text-center text-xs font-extrabold transition ${
              onglet === 'duos'
                ? 'border-forest bg-forest text-on-primary shadow-sm'
                : 'border-line bg-paper text-ink-soft hover:border-forest/40 hover:text-ink'
            }`}
          >
            <span className="block">3. ثنائيات الخلط القاتل</span>
            <span className="mt-0.5 flex justify-center">
              <RatioLtr
                a={duosReussis.length}
                b={DUOS_VERBES_PIEGES.length}
                className={`text-[10.5px] font-bold ${
                  onglet === 'duos' ? 'text-on-primary/85' : 'text-mute'
                }`}
              />
            </span>
          </button>
        </div>

        {/* شريط البحث وتصنيف الـ 26 فعلًا في التبويب 2 */}
        {onglet === 'verbes26' && (
          <>
            <div className="mt-3">
              <label htmlFor="verbes26-search" className="sr-only">
                ابحث عن فعل أدائي
              </label>
              <input
                id="verbes26-search"
                type="search"
                value={recherche}
                onChange={(e) => setRecherche(e.target.value)}
                placeholder="ابحث عن فعل (مثل: حلّل، صادق، فسّر، مخطط، فرضية...)"
                className="min-h-[42px] w-full rounded-xl border border-line bg-paper px-3.5 text-sm font-semibold text-ink placeholder:text-mute focus:border-forest focus:outline-none"
              />
            </div>

            <div className="mt-3 flex flex-wrap gap-1.5" role="tablist" aria-label="تصنيف الأفعال الأدائية">
              {FAMILLES_VERBES.map((f) => {
                const actif = famille === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    role="tab"
                    aria-selected={actif}
                    onClick={() => {
                      sonClic();
                      setFamille(f.id);
                    }}
                    className={`min-h-[36px] rounded-xl border px-3 py-1.5 text-xs font-extrabold transition ${
                      actif
                        ? 'border-forest bg-forest text-on-primary'
                        : 'border-line bg-paper text-ink-soft hover:border-forest/40'
                    }`}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>
          </>
        )}

        {/* شريط اختيار الثنائيات الخمس في التبويب 3 */}
        {onglet === 'duos' && (
          <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="اختيار ثنائية الفعلين">
            {DUOS_VERBES_PIEGES.map((d, i) => {
              const actif = i === idxDuo;
              const fait = duosReussis.includes(d.id);
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => allerDuo(i)}
                  className={`min-h-[36px] rounded-xl border px-3 text-xs font-extrabold transition ${
                    actif
                      ? 'border-forest bg-paper text-forest shadow-sm'
                      : fait
                        ? 'border-forest/40 bg-sage-soft text-forest'
                        : 'border-line bg-paper/75 text-ink-soft hover:border-forest/40 hover:text-ink'
                  }`}
                >
                  {fait ? '✓ ' : ''}
                  {nb(i + 1)}. {d.verbeA.nom.split(' ')[0]} ≠ {d.verbeB.nom.split(' ')[0]}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* التبويب 1 (الجديد!): محلّل أيّ تعليمة بكالوريا فوريًا (X-Ray) */}
      {onglet === 'xray' && (
        <article className="carte space-y-4 p-5 sm:p-6" data-testid="analyseur-consigne-xray">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="xray-consigne-input" className="text-xs font-black text-forest sm:text-sm">
                اكتب أو الصق أيّ تعليمة من موضوع بكالوريا حقيقي لتفكيكها كأستاذ:
              </label>
              {texteConsigne.trim() && (
                <button
                  type="button"
                  onClick={() => {
                    sonClic();
                    setTexteConsigne('');
                  }}
                  className="text-xs font-bold text-mute underline underline-offset-4 hover:text-ink"
                >
                  مسح النص
                </button>
              )}
            </div>

            <textarea
              id="xray-consigne-input"
              rows={2}
              value={texteConsigne}
              onChange={(e) => setTexteConsigne(e.target.value)}
              placeholder="مثال: باستغلالك للوثيقة (2)، صادق على صحّة فرضياتك المقترحة حول آلية تأثير الدواء..."
              className="mt-2 w-full rounded-2xl border border-forest/35 bg-bg/60 p-3.5 text-sm font-bold leading-relaxed text-ink placeholder:text-mute focus:border-forest focus:outline-none"
            />

            {/* أمثلة بكالوريا سريعة للضغط الفوري */}
            <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-extrabold text-mute">جرّب تعليمات باك حقيقية:</span>
              {EXEMPLES_CONSIGNES_XRAY.map((ex) => {
                const actif = texteConsigne.trim() === ex.consigne.trim();
                return (
                  <button
                    key={ex.id}
                    type="button"
                    onClick={() => {
                      sonClic();
                      setTexteConsigne(ex.consigne);
                    }}
                    className={`min-h-[34px] rounded-xl border px-2.5 text-[11px] font-extrabold transition ${
                      actif
                        ? 'border-forest bg-forest text-on-primary'
                        : 'border-line bg-paper text-ink-soft hover:border-forest/50 hover:text-ink'
                    }`}
                  >
                    {ex.labelCourt}
                  </button>
                );
              })}
            </div>
          </div>

          {/* نتائج الأشعّة السينية للتعليمة */}
          {analyseXray.scoreConfiance !== 'inconnu' ? (
            <div className="space-y-3.5 border-t border-line pt-4" data-testid="xray-resultat">
              {/* بطاقة الحكم: مغلقة أم مفتوحة + الأفعال المكتشفة */}
              <div className="grid gap-3 sm:grid-cols-2">
                <div
                  className={`rounded-2xl border p-4 ${
                    analyseXray.typeTache === 'complexe'
                      ? 'border-honey-line bg-honey-soft/35'
                      : 'border-forest/35 bg-sage-soft/45'
                  }`}
                >
                  <p className="text-[11px] font-extrabold text-mute">تشخيص نوع المهمة:</p>
                  <p
                    className={`font-naskh mt-1 text-base font-black ${
                      analyseXray.typeTache === 'complexe' ? 'text-honey-ink' : 'text-forest'
                    }`}
                  >
                    {analyseXray.typeTache === 'complexe'
                      ? 'مهمة مركّبة (تعليمة مفتوحة)'
                      : 'مهمة بسيطة (تعليمة مغلقة)'}
                  </p>
                  <p className="mt-1.5 text-xs font-semibold leading-relaxed text-ink">
                    {analyseXray.raisonTypeTache}
                  </p>
                </div>

                <div className="rounded-2xl border border-line bg-bg/70 p-4">
                  <p className="text-[11px] font-extrabold text-mute">
                    الأفعال الأدائية المكتشفة ({nb(analyseXray.verbesDetectes.length)}):
                  </p>
                  <div className="mt-2 space-y-2">
                    {analyseXray.verbesDetectes.map((v) => (
                      <div key={v.id} className="rounded-xl border border-forest/25 bg-paper px-3 py-2 text-xs">
                        <p className="font-black text-forest">{v.verbe}</p>
                        <p className="mt-0.5 font-semibold text-ink-soft">{v.roleExact}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* تنبيه الفعل الحِربائي إذا انطبق */}
              {analyseXray.alerteCameleon && (
                <div
                  role="alert"
                  className="rounded-2xl border-2 border-honey-line bg-honey-soft/50 p-3.5 text-xs font-extrabold leading-relaxed text-honey-ink"
                >
                  ⚠ {analyseXray.alerteCameleon}
                </div>
              )}

              {/* خطّة ورقة الإجابة الجاهزة خطوة بخطوة */}
              <div className="rounded-2xl border border-forest/35 bg-paper p-4">
                <p className="text-xs font-black text-forest sm:text-sm">
                  خطة ورقة إجابتك الجاهزة خطوة بخطوة (المسوّدة ← الورقة):
                </p>
                <ol className="mt-2.5 space-y-2">
                  {analyseXray.planFeuilleExamen.map((etape, i) => (
                    <li
                      key={i}
                      className="rounded-xl border border-line bg-bg/60 px-3.5 py-2.5 text-xs font-bold leading-relaxed text-ink sm:text-sm"
                    >
                      {etape}
                    </li>
                  ))}
                </ol>
              </div>

              {/* صيغ 20/20 المضمونة مقابل الفخاخ الممنوعة */}
              {analyseXray.formulesGaranties.length > 0 && (
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl border border-forest/30 bg-sage-soft/40 p-3.5 text-xs leading-relaxed">
                    <p className="font-black text-forest">✓ صيغ مضمونة في سلم التنقيط:</p>
                    <ul className="mt-1.5 space-y-1.5 font-semibold text-ink">
                      {analyseXray.formulesGaranties.map((f, idx) => (
                        <li key={idx}>• {f}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-2xl border border-clay/30 bg-clay/8 p-3.5 text-xs leading-relaxed">
                    <p className="font-black text-clay">✕ فخاخ تُفقدك العلامة:</p>
                    <ul className="mt-1.5 space-y-1.5 font-semibold text-ink">
                      {analyseXray.piegesAEviter.map((p, idx) => (
                        <li key={idx}>• {p}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-line bg-bg/50 p-5 text-center text-xs font-bold text-mute">
              {analyseXray.raisonTypeTache}
            </div>
          )}
        </article>
      )}

      {/* التبويب 2: شبكة الأفعال الـ 26 */}
      {onglet === 'verbes26' &&
        (verbes.length === 0 ? (
          <div className="carte p-6 text-center text-sm font-bold text-mute">
            لا يوجد فعل مطابق لـ «{recherche}». جرّب كلمة أقصر أو اختر «الكل (26)».
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {verbes.map((v) => {
              const ouvert = ouvertId === v.id;
              return (
                <article
                  key={v.id}
                  className={`carte overflow-hidden p-4 transition ${
                    ouvert ? 'border-forest/50 shadow-sm' : ''
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      sonClic();
                      setOuvertId(ouvert ? '' : v.id);
                    }}
                    aria-expanded={ouvert}
                    className="flex w-full items-start justify-between gap-2 text-right"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-bold text-mute">
                        {v.typeTache === 'complexe' ? 'مهمة مركّبة (مفتوحة)' : 'مهمة بسيطة (مغلقة)'}
                      </p>
                      <h3 className="font-naskh mt-0.5 text-base font-black text-forest">
                        {v.verbe}
                      </h3>
                      <p className="mt-1 text-xs font-semibold leading-relaxed text-ink-soft">
                        {v.roleExact}
                      </p>
                    </div>
                    <span
                      className="mt-1 shrink-0 text-xs font-black text-mute"
                      aria-hidden="true"
                    >
                      {ouvert ? '▲' : '▼'}
                    </span>
                  </button>

                  {ouvert && (
                    <div className="mt-3 space-y-2.5 border-t border-line pt-3 text-xs leading-relaxed">
                      <div className="rounded-xl border border-clay/30 bg-clay/8 px-3 py-2">
                        <span className="block font-black text-clay">✕ صيغة تُفقدك النقاط:</span>
                        <span className="mt-0.5 block font-semibold text-ink">{v.formuleInterdite}</span>
                      </div>
                      <div className="rounded-xl border border-forest/30 bg-sage-soft/50 px-3 py-2">
                        <span className="block font-black text-forest">✓ صيغة مضمونة في سلم التنقيط:</span>
                        <span className="mt-0.5 block font-semibold text-ink">{v.formuleGarantie}</span>
                      </div>
                      <div className="rounded-xl bg-bg/80 px-3 py-2">
                        <span className="font-extrabold text-mute">مثال بكالوريا: </span>
                        <span className="font-bold text-ink">«{v.exempleBac}»</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => ouvrirDansXray(v.exempleBac)}
                        className="min-h-[38px] w-full rounded-xl border border-forest/40 bg-paper px-3 text-xs font-extrabold text-forest transition hover:bg-sage-soft"
                      >
                        افتح هذا المثال في محلّل التعليمة (X-Ray) ←
                      </button>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        ))}

      {/* التبويب 3: ثنائيات الخلط القاتل (5 مواجهات مباشرة + سؤال فلاش) */}
      {onglet === 'duos' && (
        <article className="carte space-y-4 p-5 sm:p-6" data-testid="duos-verbes-pieges">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-mute">
            <span>الكتاب {duoActuel.pageLivre} · لا تخلط بينهما يوم البكالوريا</span>
            <span className="font-extrabold text-forest">
              الثنائية <RatioLtr a={idxDuo + 1} b={DUOS_VERBES_PIEGES.length} />
              {duosReussis.includes(duoActuel.id) ? ' · ✓ متقَنة' : ''}
            </span>
          </div>

          <h3 className="font-naskh text-base font-black text-ink sm:text-lg">
            {duoActuel.titreDuo}
          </h3>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-forest/30 bg-sage-soft/35 p-4">
              <h4 className="font-naskh text-sm font-black text-forest">{duoActuel.verbeA.nom}</h4>
              <p className="mt-1.5 text-xs font-bold leading-relaxed text-ink">
                {duoActuel.verbeA.regle}
              </p>
              <div className="mt-3 rounded-xl border border-forest/20 bg-paper p-3 text-xs leading-relaxed">
                <p className="font-black text-forest">نموذج ورقة الباك:</p>
                <p className="mt-1 font-semibold text-ink-soft">{duoActuel.verbeA.exemplePapier}</p>
              </div>
            </div>

            <div className="rounded-2xl border border-honey-line bg-honey-soft/30 p-4">
              <h4 className="font-naskh text-sm font-black text-honey-ink">
                {duoActuel.verbeB.nom}
              </h4>
              <p className="mt-1.5 text-xs font-bold leading-relaxed text-ink">
                {duoActuel.verbeB.regle}
              </p>
              <div className="mt-3 rounded-xl border border-honey-line/60 bg-paper p-3 text-xs leading-relaxed">
                <p className="font-black text-honey-ink">نموذج ورقة الباك:</p>
                <p className="mt-1 font-semibold text-ink-soft">{duoActuel.verbeB.exemplePapier}</p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-line bg-bg/70 p-4">
            <p className="text-xs font-black text-forest">اختبار فلاش للتثبيت الفوري:</p>
            <p className="mt-1.5 text-xs font-extrabold leading-relaxed text-ink sm:text-sm">
              {duoActuel.questionFlash}
            </p>

            <div className="mt-3 space-y-2">
              {duoActuel.optionsFlash.map((opt) => {
                const choisi = choixDuo === opt.id;
                const bon = choixDuo !== null && opt.estCorrect;
                const faux = choisi && !opt.estCorrect;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={choixDuo !== null}
                    onClick={() => repondreDuo(opt.id)}
                    className={`flex min-h-[48px] w-full items-start gap-2.5 rounded-xl border-2 px-3.5 py-2.5 text-right text-xs font-bold leading-relaxed transition ${
                      bon
                        ? 'border-forest bg-sage-soft/60 text-ink'
                        : faux
                          ? 'border-clay bg-clay/10 text-ink'
                          : 'border-line bg-paper text-ink hover:border-forest'
                    }`}
                  >
                    <span aria-hidden="true" className="font-black">
                      {bon ? '✓' : faux ? '✕' : '•'}
                    </span>
                    <span className="flex-1">{opt.label}</span>
                  </button>
                );
              })}
            </div>

            {optDuoChoisie && (
              <div className="mt-3 flex flex-col gap-3 rounded-xl border border-line bg-paper p-3.5 text-xs sm:flex-row sm:items-center sm:justify-between">
                <p className="min-w-0 flex-1 font-semibold leading-relaxed text-ink">
                  <strong className={optDuoChoisie.estCorrect ? 'text-forest' : 'text-clay'}>
                    {optDuoChoisie.estCorrect ? '✓ دقيق 100%! ' : '✕ تذكّر القاعدة: '}
                  </strong>
                  {duoActuel.explicationFlash}
                </p>
                <div className="flex w-full shrink-0 flex-col gap-2 sm:w-auto sm:flex-row">
                  {!optDuoChoisie.estCorrect && (
                    <button
                      type="button"
                      onClick={() => {
                        sonClic();
                        setChoixDuo(null);
                      }}
                      className="btn btn-secondary min-h-[40px] w-full px-4 text-xs font-extrabold sm:w-auto"
                    >
                      أعد المحاولة ↻
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => allerDuo((idxDuo + 1) % DUOS_VERBES_PIEGES.length)}
                    className="btn btn-primary min-h-[40px] w-full px-4 text-xs sm:w-auto"
                  >
                    الثنائية التالية ←
                  </button>
                </div>
              </div>
            )}
          </div>
        </article>
      )}
    </section>
  );
}
