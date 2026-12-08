// ورشة «مصنع الاستنتاج وفاصل العلاقة ≠ التفسير» (ص 46–47 من كتاب أ. كتفي 2023)
// تبويبان داخليان مركّزان: (1) فاصل تفكيك/علاقة/تفسير (10 جمل) | (2) مصنع الاستنتاج الصحيح (6 حالات بكالوريا).

import { useState } from 'react';
import {
  CAS_USINE_CONCLUSION,
  PHRASES_ANALYSE_RELATION_EXPLICATION,
  type TypeClauseAnalyse,
} from '../../data/methodologie/kitfiVague1';
import { nb } from '../../utils/dates';
import { sonClic, sonFaux, sonJuste } from '../../utils/son';

const LTR_ISOLATE = { direction: 'ltr', unicodeBidi: 'isolate' } as const;

interface Props {
  clausesReussies: string[];
  conclusionsReussies: string[];
  onClauseReussie: (id: string) => void;
  onConclusionReussie: (id: string) => void;
  onEtapeSuivante?: () => void;
}

type OngletInterne = 'clauses' | 'usine';

const LABELS_TYPES_CLAUSE: Record<TypeClauseAnalyse, { titre: string; sousTitre: string }> = {
  deconstruction: {
    titre: 'تفكيك معطيات',
    sousTitre: 'وصف رقمي/وصفي محايد دون سبب',
  },
  relation: {
    titre: 'علاقة (كلّما...)',
    sousTitre: 'ربط طردي أو عكسي بين المتغيّرين',
  },
  explication: {
    titre: 'تفسير (لأنّ / يدلّ على)',
    sousTitre: 'توظيف سبب علمي أو «هذا يدلّ على»',
  },
};

const LABELS_ERREUR_CONCLUSION: Record<string, string> = {
  redescription: 'إعادة وصف للأرقام فقط (0ن في الاستنتاج)',
  explication: 'تفسير وليست خلاصة',
  horsSujet: 'استباق لمعطيات وثيقة لم تُدرس بعد أو تعميم خاطئ',
};

export default function AtelierConclusionRelation({
  clausesReussies,
  conclusionsReussies,
  onClauseReussie,
  onConclusionReussie,
  onEtapeSuivante,
}: Props) {
  const [onglet, setOnglet] = useState<OngletInterne>('clauses');

  // حالة التبويب 1: فاصل تفكيك / علاقة / تفسير
  const [idxClause, setIdxClause] = useState(0);
  const [choixClause, setChoixClause] = useState<TypeClauseAnalyse | null>(null);

  // حالة التبويب 2: مصنع الاستنتاج الصحيح
  const [idxConc, setIdxConc] = useState(0);
  const [choixConc, setChoixConc] = useState<string | null>(null);
  const [modeLangue, setModeLangue] = useState<'papier' | 'darja'>('papier');

  const phraseActuelle = PHRASES_ANALYSE_RELATION_EXPLICATION[idxClause];
  const casActuel = CAS_USINE_CONCLUSION[idxConc];

  function choisirClause(type: TypeClauseAnalyse) {
    if (choixClause) return;
    setChoixClause(type);
    if (type === phraseActuelle.typeExact) {
      sonJuste();
      onClauseReussie(phraseActuelle.id);
    } else {
      sonFaux();
    }
  }

  function allerClause(i: number) {
    sonClic();
    setIdxClause(i);
    setChoixClause(null);
  }

  function choisirConclusion(optId: string) {
    if (choixConc) return;
    setChoixConc(optId);
    const opt = casActuel.options.find((o) => o.id === optId);
    if (opt?.estCorrect) {
      sonJuste();
      onConclusionReussie(casActuel.id);
    } else {
      sonFaux();
    }
  }

  function allerConclusion(i: number) {
    sonClic();
    setIdxConc(i);
    setChoixConc(null);
  }

  const clauseJuste = choixClause === phraseActuelle.typeExact;
  const optConcChoisie = choixConc
    ? casActuel.options.find((o) => o.id === choixConc) ?? null
    : null;
  const bonneConclusion = casActuel.options.find((o) => o.estCorrect);

  return (
    <section
      className="space-y-4"
      aria-label="ورشة مصنع الاستنتاج وفاصل العلاقة والتفسير"
      data-testid="atelier-conclusion-relation"
    >
      {/* الترويسة ومبدّل التبويبين الداخليين */}
      <div className="carte border-forest/25 bg-sage-soft/30 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-mute">
          <span>منهجية التحليل والاستنتاج · التمرين 2 و 3</span>
          <bdi dir="ltr" style={LTR_ISOLATE} className="tnum inline-block font-extrabold text-forest">
            {nb(clausesReussies.length + conclusionsReussies.length)} /{' '}
            {nb(PHRASES_ANALYSE_RELATION_EXPLICATION.length + CAS_USINE_CONCLUSION.length)}
          </bdi>
        </div>

        <h2 className="font-naskh mt-1 text-lg font-black text-ink sm:text-xl">
          فاصل «العلاقة ≠ التفسير» ومصنع الاستنتاج الصحيح
        </h2>
        <p className="mt-1 text-xs font-semibold leading-relaxed text-ink-soft sm:text-sm">
          أكبر فخّين يُفقدان النقاط في التمرين 2 و3: كتابة «هذا يدلّ على» داخل التحليل، وإعادة وصف
          الأرقام مكان الاستنتاج.
        </p>
        <p className="mt-2 rounded-xl border border-forest/20 bg-paper/80 px-3 py-2 text-[11.5px] font-bold leading-relaxed text-forest">
          تنبيه مهم: المقصود هنا «العلاقة البيانية» داخل فعل «حلّل» (طردية/عكسية بلا «لأنّ»)؛ أمّا إذا جاءت تعليمة مستقلّة بصيغة «حدّد العلاقة بين الشرط والنتيجة» فتتطلّب ربطًا سببيًا.
        </p>

        {/* تبويبان داخليان نظيفان */}
        <div
          className="mt-4 grid grid-cols-2 gap-2"
          role="tablist"
          aria-label="أقسام ورشة الاستنتاج والعلاقة"
        >
          <button
            type="button"
            role="tab"
            aria-selected={onglet === 'clauses'}
            onClick={() => {
              sonClic();
              setOnglet('clauses');
            }}
            className={`min-h-[44px] rounded-xl border px-3 py-2 text-center text-xs font-extrabold transition ${
              onglet === 'clauses'
                ? 'border-forest bg-forest text-on-primary shadow-sm'
                : 'border-line bg-paper text-ink-soft hover:border-forest/40 hover:text-ink'
            }`}
          >
            <span className="block">1. فاصل العلاقة ≠ التفسير</span>
            <bdi
              dir="ltr"
              style={LTR_ISOLATE}
              className={`tnum block text-[10.5px] font-bold ${
                onglet === 'clauses' ? 'text-on-primary/85' : 'text-mute'
              }`}
            >
              {nb(clausesReussies.length)} / {nb(PHRASES_ANALYSE_RELATION_EXPLICATION.length)}
            </bdi>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={onglet === 'usine'}
            onClick={() => {
              sonClic();
              setOnglet('usine');
            }}
            className={`min-h-[44px] rounded-xl border px-3 py-2 text-center text-xs font-extrabold transition ${
              onglet === 'usine'
                ? 'border-forest bg-forest text-on-primary shadow-sm'
                : 'border-line bg-paper text-ink-soft hover:border-forest/40 hover:text-ink'
            }`}
          >
            <span className="block">2. مصنع الاستنتاج الصحيح</span>
            <bdi
              dir="ltr"
              style={LTR_ISOLATE}
              className={`tnum block text-[10.5px] font-bold ${
                onglet === 'usine' ? 'text-on-primary/85' : 'text-mute'
              }`}
            >
              {nb(conclusionsReussies.length)} / {nb(CAS_USINE_CONCLUSION.length)}
            </bdi>
          </button>
        </div>
      </div>

      {/* التبويب 1: فاصل تفكيك / علاقة / تفسير */}
      {onglet === 'clauses' && (
        <article className="carte p-5 sm:p-6" data-testid="tab-clauses-relation">
          {/* تنقّل سريع بين الجمل الـ 10 */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-bold text-mute">
              {phraseActuelle.uniteLabel} · الجملة{' '}
              <bdi dir="ltr" style={LTR_ISOLATE} className="tnum inline-block font-extrabold text-forest">
                {nb(idxClause + 1)} / {nb(PHRASES_ANALYSE_RELATION_EXPLICATION.length)}
              </bdi>
            </p>
            <div
              className="grid w-full grid-cols-5 gap-1.5 sm:flex sm:w-auto sm:flex-wrap"
              role="group"
              aria-label="اختيار الجملة"
            >
              {PHRASES_ANALYSE_RELATION_EXPLICATION.map((p, i) => {
                const fait = clausesReussies.includes(p.id);
                const actif = i === idxClause;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => allerClause(i)}
                    className={`tnum flex h-8 min-w-[30px] items-center justify-center rounded-lg border px-1.5 text-xs font-extrabold transition ${
                      actif
                        ? 'border-forest bg-forest text-on-primary'
                        : fait
                          ? 'border-forest/40 bg-sage-soft text-forest'
                          : 'border-line bg-paper text-mute hover:border-forest/40 hover:text-ink'
                    }`}
                  >
                    {nb(i + 1)}
                  </button>
                );
              })}
            </div>
          </div>

          <p className="mt-3 text-xs font-extrabold text-forest">
            صنّف هذه الجملة كما يقرأها المصحّح على ورقة البكالوريا:
          </p>
          <blockquote className="font-naskh mt-2 rounded-2xl border border-line bg-bg/75 p-4 text-base font-extrabold leading-relaxed text-ink sm:text-lg">
            «{phraseActuelle.phrase}»
          </blockquote>

          {/* أزرار التصنيف الثلاثة */}
          <div className="mt-4 grid gap-2.5 sm:grid-cols-3">
            {(['deconstruction', 'relation', 'explication'] as TypeClauseAnalyse[]).map((type) => {
              const estChoisi = choixClause === type;
              const estBon = choixClause !== null && type === phraseActuelle.typeExact;
              const estFaux = estChoisi && type !== phraseActuelle.typeExact;
              const meta = LABELS_TYPES_CLAUSE[type];
              return (
                <button
                  key={type}
                  type="button"
                  disabled={choixClause !== null}
                  onClick={() => choisirClause(type)}
                  className={`flex min-h-[68px] flex-col items-start justify-center rounded-2xl border-2 px-3.5 py-3 text-right transition ${
                    estBon
                      ? 'border-forest bg-sage-soft/65 text-ink'
                      : estFaux
                        ? 'border-clay bg-clay/10 text-ink'
                        : 'border-line bg-paper text-ink hover:border-forest hover:bg-sage-soft/30'
                  }`}
                >
                  <span className="text-xs font-black sm:text-sm">
                    {estBon ? '✓ ' : estFaux ? '✕ ' : ''}
                    {meta.titre}
                  </span>
                  <span className="mt-1 text-[11px] font-semibold text-mute">
                    {meta.sousTitre}
                  </span>
                </button>
              );
            })}
          </div>

          {choixClause && (
            <div className="mt-4 space-y-3">
              <div
                role="status"
                className={`rounded-2xl border p-4 text-xs leading-relaxed sm:text-sm ${
                  clauseJuste
                    ? 'border-forest/35 bg-sage-soft/50 text-ink'
                    : 'border-clay/35 bg-clay/10 text-ink'
                }`}
              >
                <p className={`font-black ${clauseJuste ? 'text-forest' : 'text-clay'}`}>
                  {clauseJuste
                    ? `✓ أحسنت! هذه الجملة هي «${LABELS_TYPES_CLAUSE[phraseActuelle.typeExact].titre}».`
                    : `✕ التصنيف الصحيح هو «${LABELS_TYPES_CLAUSE[phraseActuelle.typeExact].titre}».`}
                </p>
                <p className="mt-1 font-semibold text-ink-soft">{phraseActuelle.alertePiege}</p>
              </div>

              <div className="rounded-2xl border border-line bg-bg/70 px-4 py-3 text-xs leading-relaxed">
                <p className="font-black text-forest">طبّقها هكذا في ورقتك يوم الباك:</p>
                <p className="mt-1 font-semibold text-ink">{phraseActuelle.correctionPapier}</p>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-col gap-2 sm:flex-row">
                  {!clauseJuste && (
                    <button
                      type="button"
                      onClick={() => {
                        sonClic();
                        setChoixClause(null);
                      }}
                      className="btn btn-secondary min-h-[44px] w-full px-4 text-xs font-extrabold sm:w-auto"
                    >
                      أعد المحاولة ↻
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      sonClic();
                      setOnglet('usine');
                    }}
                    className="btn btn-secondary min-h-[44px] w-full px-4 text-xs sm:w-auto"
                  >
                    انتقل إلى مصنع الاستنتاج ←
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    allerClause((idxClause + 1) % PHRASES_ANALYSE_RELATION_EXPLICATION.length)
                  }
                  className="btn btn-primary min-h-[44px] w-full px-5 text-xs sm:w-auto"
                >
                  {idxClause + 1 < PHRASES_ANALYSE_RELATION_EXPLICATION.length
                    ? 'الجملة التالية ←'
                    : 'إعادة من الجملة 1'}
                </button>
              </div>
            </div>
          )}
        </article>
      )}

      {/* التبويب 2: مصنع الاستنتاج الصحيح («كيف أستنتج أستاذة؟») */}
      {onglet === 'usine' && (
        <article className="carte p-5 sm:p-6" data-testid="tab-usine-conclusion">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-bold text-mute">
              {casActuel.uniteLabel} · {casActuel.sourceLivre}
            </p>
            <div className="flex flex-wrap gap-1" role="group" aria-label="اختيار حالة الاستنتاج">
              {CAS_USINE_CONCLUSION.map((c, i) => {
                const fait = conclusionsReussies.includes(c.id);
                const actif = i === idxConc;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => allerConclusion(i)}
                    className={`tnum flex h-8 min-w-[32px] items-center justify-center rounded-lg border px-2 text-xs font-extrabold transition ${
                      actif
                        ? 'border-forest bg-forest text-on-primary'
                        : fait
                          ? 'border-forest/40 bg-sage-soft text-forest'
                          : 'border-line bg-paper text-mute hover:border-forest/40 hover:text-ink'
                    }`}
                  >
                    {nb(i + 1)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* السياق + التفكيك المعطى */}
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-forest/25 bg-sage-soft/35 p-3.5">
              <p className="text-[11px] font-black text-forest">1. هدف التجربة من السياق:</p>
              <p className="mt-1 text-xs font-bold leading-relaxed text-ink sm:text-sm">
                {casActuel.objectifContexte}
              </p>
            </div>
            <div className="rounded-2xl border border-line bg-bg/75 p-3.5">
              <p className="text-[11px] font-black text-mute">2. التفكيك والعلاقة المنجَزان:</p>
              <p className="mt-1 text-xs font-semibold leading-relaxed text-ink-soft sm:text-sm">
                {casActuel.deconstructionDonnee}
              </p>
            </div>
          </div>

          <p className="mt-4 text-xs font-extrabold text-ink">
            3. اختر الاستنتاج الذي يمنحك <span dir="ltr" className="inline-block">20/20</span> دون
            إعادة وصف ودون استباق للوثيقة 2:
          </p>

          <div className="mt-2.5 space-y-2.5">
            {casActuel.options.map((opt) => {
              const choisi = choixConc === opt.id;
              const revelerBon = choixConc !== null && opt.estCorrect;
              const revelerFaux = choisi && !opt.estCorrect;
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={choixConc !== null}
                  onClick={() => choisirConclusion(opt.id)}
                  className={`flex min-h-[54px] w-full flex-col items-start rounded-2xl border-2 px-4 py-3 text-right text-xs font-bold leading-relaxed transition sm:text-sm ${
                    revelerBon
                      ? 'border-forest bg-sage-soft/60 text-ink'
                      : revelerFaux
                        ? 'border-clay bg-clay/10 text-ink'
                        : 'border-line bg-paper text-ink hover:border-forest hover:bg-sage-soft/30'
                  }`}
                >
                  <span>
                    {revelerBon ? '✓ ' : revelerFaux ? '✕ ' : ''}
                    {opt.texte}
                  </span>
                  {choixConc !== null && !opt.estCorrect && opt.typeErreur && (
                    <span className="mt-1 text-[11px] font-extrabold text-clay">
                      نوع الفخّ: {LABELS_ERREUR_CONCLUSION[opt.typeErreur]}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {optConcChoisie && (
            <div className="mt-4 space-y-3">
              <div
                role="status"
                className={`rounded-2xl border p-4 text-xs leading-relaxed sm:text-sm ${
                  optConcChoisie.estCorrect
                    ? 'border-forest/35 bg-sage-soft/50 text-ink'
                    : 'border-clay/35 bg-clay/10 text-ink'
                }`}
              >
                <p className={`font-black ${optConcChoisie.estCorrect ? 'text-forest' : 'text-clay'}`}>
                  {optConcChoisie.estCorrect ? '✓ استنتاج نموذجي مضمون النقطة!' : '✕ لماذا خسر هذا الاستنتاج العلامة؟'}
                </p>
                <p className="mt-1 font-semibold text-ink-soft">{optConcChoisie.feedback}</p>
              </div>

              {/* معاينة سطر الورقة + مبدّل دارجة/ورقة الباك */}
              <div className="rounded-2xl border border-line bg-paper p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-black text-forest">
                    {modeLangue === 'papier'
                      ? 'طبّقها هكذا في ورقتك يوم الباك'
                      : 'خلاصة سريعة بالدارجة'}
                  </p>
                  <div className="inline-flex rounded-xl border border-line bg-bg p-0.5 text-[11px] font-extrabold">
                    <button
                      type="button"
                      onClick={() => setModeLangue('papier')}
                      className={`min-h-[32px] rounded-lg px-2.5 transition ${
                        modeLangue === 'papier'
                          ? 'bg-forest text-on-primary'
                          : 'text-ink-soft hover:text-ink'
                      }`}
                    >
                      صيغة الورقة
                    </button>
                    <button
                      type="button"
                      onClick={() => setModeLangue('darja')}
                      className={`min-h-[32px] rounded-lg px-2.5 transition ${
                        modeLangue === 'darja'
                          ? 'bg-forest text-on-primary'
                          : 'text-ink-soft hover:text-ink'
                      }`}
                    >
                      بالدارجة
                    </button>
                  </div>
                </div>

                {modeLangue === 'papier' ? (
                  <div className="mt-2.5 space-y-2 text-xs leading-relaxed">
                    {bonneConclusion && (
                      <p className="rounded-xl border border-forest/25 bg-sage-soft/40 px-3 py-2 font-bold text-ink">
                        الاستنتاج: {bonneConclusion.texte}
                      </p>
                    )}
                    <p className="font-semibold text-ink-soft">{casActuel.reglePapier}</p>
                  </div>
                ) : (
                  <p className="mt-2.5 text-xs font-semibold leading-relaxed text-ink sm:text-sm">
                    {casActuel.astuceDarja}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-col gap-2 sm:flex-row">
                  {!optConcChoisie.estCorrect && (
                    <button
                      type="button"
                      onClick={() => {
                        sonClic();
                        setChoixConc(null);
                      }}
                      className="btn btn-secondary min-h-[44px] w-full px-4 text-xs font-extrabold sm:w-auto"
                    >
                      أعد المحاولة ↻
                    </button>
                  )}
                  {onEtapeSuivante && (
                    <button
                      type="button"
                      onClick={() => {
                        sonClic();
                        onEtapeSuivante();
                      }}
                      className="btn btn-secondary min-h-[44px] w-full px-4 text-xs sm:w-auto"
                    >
                      الورشة التالية: المصادقة التدريجية ←
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => allerConclusion((idxConc + 1) % CAS_USINE_CONCLUSION.length)}
                  className="btn btn-primary min-h-[44px] w-full px-5 text-xs sm:w-auto"
                >
                  {idxConc + 1 < CAS_USINE_CONCLUSION.length
                    ? 'الحالة التالية ←'
                    : 'إعادة من الحالة 1'}
                </button>
              </div>
            </div>
          )}
        </article>
      )}
    </section>
  );
}
