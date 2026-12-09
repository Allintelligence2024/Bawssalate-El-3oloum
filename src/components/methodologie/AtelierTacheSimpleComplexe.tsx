// مختبر «تعليمة مغلقة أم مفتوحة؟» — تدريب سريع على التمييز بين المهمة البسيطة والمهمة المركّبة وهيكلة الإجابة في البكالوريا.

import { useMemo, useState } from 'react';
import {
  DEFIS_TACHES_METHODO,
  evaluerChoixTache,
  type TypeTache,
} from '../../data/methodologie/kitfiMethodo';
import { DEFIS_VERBES_CAMELEONS } from '../../data/methodologie/kitfiVague1';
import { analyserConsigneBac } from '../../data/methodologie/analyseurConsigne';
import { RubanAnatomieConsigne } from './AnatomieConsigneXRay';
import { nb } from '../../utils/dates';
import { sonClic, sonFaux, sonJuste } from '../../utils/son';
import { enregistrerFuite, enregistrerReparationFuite } from '../../utils/radarFuites';
import { BdiLtr } from '../BdiLtr';

const LTR_ISOLATE = { direction: 'ltr', unicodeBidi: 'isolate' } as const;

interface Props {
  tachesReussies: string[];
  onTacheReussie: (id: string) => void;
  cameleonsReussis?: string[];
  onCameleonReussi?: (id: string) => void;
  onRetourHub: () => void;
}

type OngletInterne = 'taches' | 'cameleons';

export default function AtelierTacheSimpleComplexe({
  tachesReussies,
  onTacheReussie,
  cameleonsReussis = [],
  onCameleonReussi,
  onRetourHub,
}: Props) {
  const [onglet, setOnglet] = useState<OngletInterne>('taches');

  // حالة التبويب 1: مغلقة أم مفتوحة
  const [index, setIndex] = useState(0);
  const [choix, setChoix] = useState<TypeTache | null>(null);

  // حالة التبويب 2: رادار الأفعال الحِربائية
  const [idxCam, setIdxCam] = useState(0);
  const [choixCam, setChoixCam] = useState<string | null>(null);
  const [modeLangueCam, setModeLangueCam] = useState<'papier' | 'darja'>('papier');

  const defi = DEFIS_TACHES_METHODO[index];
  const analyseDefi = useMemo(() => analyserConsigneBac(defi.consigne), [defi.consigne]);
  const resultat = choix ? evaluerChoixTache(defi, choix) : null;
  const estReussi = tachesReussies.includes(defi.id);

  const cameleon = DEFIS_VERBES_CAMELEONS[idxCam];
  const analyseCameleon = useMemo(
    () => analyserConsigneBac(cameleon.consigne),
    [cameleon.consigne],
  );
  const optCamChoisie = choixCam
    ? cameleon.options.find((o) => o.id === choixCam) ?? null
    : null;

  function choisir(type: TypeTache) {
    if (choix) return;
    setChoix(type);
    const evalRes = evaluerChoixTache(defi, type);
    if (evalRes.ok) {
      sonJuste();
      onTacheReussie(defi.id);
      enregistrerReparationFuite('verbes_action');
    } else {
      sonFaux();
      enregistrerFuite('verbes_action', 'tache-simple-complexe', defi.consigne.slice(0, 60));
    }
  }

  function allerA(nouvelIndex: number) {
    sonClic();
    setIndex(nouvelIndex);
    setChoix(null);
  }

  function choisirCameleon(optId: string) {
    if (choixCam) return;
    setChoixCam(optId);
    const opt = cameleon.options.find((o) => o.id === optId);
    if (opt?.estCorrect) {
      sonJuste();
      onCameleonReussi?.(cameleon.id);
      enregistrerReparationFuite('verbes_action');
    } else {
      sonFaux();
      enregistrerFuite('verbes_action', 'radar-cameleon', cameleon.verbe);
    }
  }

  function allerCameleon(nouvelIndex: number) {
    sonClic();
    setIdxCam(nouvelIndex);
    setChoixCam(null);
  }

  return (
    <section
      className="space-y-4"
      aria-label="مختبر تعليمة مغلقة أم مفتوحة ورادار الأفعال الحربائية"
      data-testid="atelier-tache-simple-complexe"
    >
      {/* الترويسة ومبدّل التبويبين */}
      <div className="carte border-forest/25 bg-sage-soft/30 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-mute">
          <span>منهجية البكالوريا الحديثة · تفكيك التعليمة</span>
          <bdi dir="ltr" style={LTR_ISOLATE} className="tnum inline-block font-extrabold text-forest">
            {nb(tachesReussies.length + cameleonsReussis.length)} /{' '}
            {nb(DEFIS_TACHES_METHODO.length + DEFIS_VERBES_CAMELEONS.length)}
          </bdi>
        </div>

        <h2 className="font-naskh mt-1 text-lg font-extrabold text-ink sm:text-xl">
          مغلقة أم مفتوحة؟ + رادار الأفعال الحِربائية
        </h2>

        {/* تبويبان داخليان */}
        <div
          className="mt-3 grid grid-cols-2 gap-2"
          role="tablist"
          aria-label="أوضاع مختبر فكّ التعليمة"
        >
          <button
            type="button"
            role="tab"
            aria-selected={onglet === 'taches'}
            onClick={() => {
              sonClic();
              setOnglet('taches');
            }}
            className={`min-h-[44px] rounded-xl border px-3 py-2 text-center text-xs font-extrabold transition ${
              onglet === 'taches'
                ? 'border-forest bg-forest text-on-primary shadow-sm'
                : 'border-line bg-paper text-ink-soft hover:border-forest/40 hover:text-ink'
            }`}
          >
            <span className="block">1. مغلقة أم مفتوحة؟</span>
            <bdi
              dir="ltr"
              style={LTR_ISOLATE}
              className={`tnum block text-[10.5px] font-bold ${
                onglet === 'taches' ? 'text-on-primary/85' : 'text-mute'
              }`}
            >
              {nb(tachesReussies.length)} / {nb(DEFIS_TACHES_METHODO.length)}
            </bdi>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={onglet === 'cameleons'}
            onClick={() => {
              sonClic();
              setOnglet('cameleons');
            }}
            className={`min-h-[44px] rounded-xl border px-3 py-2 text-center text-xs font-extrabold transition ${
              onglet === 'cameleons'
                ? 'border-forest bg-forest text-on-primary shadow-sm'
                : 'border-line bg-paper text-ink-soft hover:border-forest/40 hover:text-ink'
            }`}
          >
            <span className="block">2. رادار الأفعال الحِربائية</span>
            <bdi
              dir="ltr"
              style={LTR_ISOLATE}
              className={`tnum block text-[10.5px] font-bold ${
                onglet === 'cameleons' ? 'text-on-primary/85' : 'text-mute'
              }`}
            >
              {nb(cameleonsReussis.length)} / {nb(DEFIS_VERBES_CAMELEONS.length)}
            </bdi>
          </button>
        </div>

        {/* شريط التنقّل السريع للتبويب النشط */}
        {onglet === 'taches' ? (
          <div
            className="mt-3 grid grid-cols-7 gap-1.5 sm:flex sm:flex-wrap"
            role="group"
            aria-label="اختيار التعليمة"
          >
            {DEFIS_TACHES_METHODO.map((d, i) => {
              const fait = tachesReussies.includes(d.id);
              const actif = i === index;
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => allerA(i)}
                  aria-current={actif ? 'step' : undefined}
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
        ) : (
          <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="اختيار الفعل الحربائي">
            {DEFIS_VERBES_CAMELEONS.map((c, i) => {
              const fait = cameleonsReussis.includes(c.id);
              const actif = i === idxCam;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => allerCameleon(i)}
                  aria-current={actif ? 'step' : undefined}
                  className={`min-h-[34px] rounded-lg border px-2.5 text-xs font-extrabold transition ${
                    actif
                      ? 'border-forest bg-forest text-on-primary'
                      : fait
                        ? 'border-forest/40 bg-sage-soft text-forest'
                        : 'border-line bg-paper text-mute hover:border-forest/40 hover:text-ink'
                  }`}
                >
                  {fait ? '✓ ' : ''}
                  {nb(i + 1)}. {c.verbe}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* محتوى التبويب 1: مغلقة أم مفتوحة؟ */}
      {onglet === 'taches' && (
        <article className="carte p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-mute">
            <span>{defi.uniteLabel}</span>
            <span className="tnum">
              التعليمة{' '}
              <bdi dir="ltr" style={LTR_ISOLATE} className="inline-block font-extrabold text-forest">
                {nb(index + 1)} / {nb(DEFIS_TACHES_METHODO.length)}
              </bdi>
              {estReussi ? ' · ✓ متقَنة' : ''}
            </span>
          </div>

          <blockquote className="font-naskh mt-3 rounded-2xl border border-forest/25 bg-bg/80 p-4 text-base font-extrabold leading-relaxed text-ink sm:text-lg">
            {resultat ? (
              <RubanAnatomieConsigne segments={analyseDefi.segmentsAnatomie} />
            ) : (
              <>«{defi.consigne}»</>
            )}
          </blockquote>

          {!choix && (
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => choisir('simple')}
                className="flex min-h-[68px] flex-col items-start justify-center rounded-2xl border-2 border-line bg-paper p-4 text-right transition hover:border-forest hover:bg-sage-soft/40 active:scale-[0.99]"
              >
                <span className="text-sm font-black text-ink">مهمة بسيطة (تعليمة مغلقة)</span>
                <span className="mt-1 text-xs font-semibold text-mute">
                  إجراء أو إجراءات صريحة ومحدّدة مباشرة (بلا خطوات مخفية)
                </span>
              </button>

              <button
                type="button"
                onClick={() => choisir('complexe')}
                className="flex min-h-[68px] flex-col items-start justify-center rounded-2xl border-2 border-line bg-paper p-4 text-right transition hover:border-forest hover:bg-sage-soft/40 active:scale-[0.99]"
              >
                <span className="text-sm font-black text-ink">مهمة مركّبة (تعليمة مفتوحة)</span>
                <span className="mt-1 text-xs font-semibold text-mute">
                  تخفي عدّة خطوات: استغلال أشكال الوثيقة ← استنتاجات ← تركيب / مصادقة
                </span>
              </button>
            </div>
          )}

          {resultat && (
            <div className="mt-5 space-y-4">
              <div
                className={`rounded-2xl border p-4 ${
                  resultat.ok
                    ? 'border-forest/35 bg-sage-soft/55 text-ink'
                    : 'border-clay/40 bg-clay/10 text-ink'
                }`}
                role="status"
              >
                <p className="text-sm font-black">
                  {resultat.ok ? '✓ ' : '✕ '}
                  {resultat.titre}
                </p>
                <p className="mt-1.5 text-xs font-semibold leading-relaxed text-ink-soft sm:text-sm">
                  {defi.explication}
                </p>
                <p className="mt-2.5 text-xs font-bold text-forest">
                  الكلمات الكاشفة: {defi.motsCles.join(' · ')}
                </p>
              </div>

              <div className="rounded-2xl border border-line bg-bg/60 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-xs font-black text-forest">
                    هيكل الإجابة المضمون في سلم التنقيط:
                  </h3>
                  <span className="tnum rounded-md bg-sage-soft px-2 py-0.5 text-[10.5px] font-black text-forest">
                    {nb(defi.squelette.length)}{' '}
                    {defi.type === 'complexe' ? 'خطوات مخفية' : 'خطوة مباشرة'} ·{' '}
                    <BdiLtr>
                      {analyseDefi.positionBacEstimee.tempsMin}–
                      {analyseDefi.positionBacEstimee.tempsMax}
                    </BdiLtr>{' '}
                    د
                  </span>
                </div>
                <ol className="mt-2.5 space-y-2 text-xs font-semibold leading-relaxed text-ink sm:text-sm">
                  {defi.squelette.map((etape, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="tnum mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-forest text-[11px] font-black text-on-primary">
                        {nb(idx + 1)}
                      </span>
                      <span>{etape}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="rounded-2xl border border-honey-line bg-honey-soft/55 px-4 py-3 text-xs font-bold leading-relaxed text-honey-ink">
                <strong>فخّ يُفقد النقاط:</strong> {defi.piegeFrequente}
              </div>

              <div className="flex flex-col gap-2 pt-1 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-col gap-2 sm:flex-row">
                  {!resultat.ok && (
                    <button
                      type="button"
                      onClick={() => {
                        sonClic();
                        setChoix(null);
                      }}
                      className="btn btn-secondary min-h-[44px] w-full px-4 text-xs font-extrabold sm:w-auto"
                    >
                      أعد المحاولة ↻
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={onRetourHub}
                    className="btn btn-secondary min-h-[44px] w-full px-4 text-xs sm:w-auto"
                  >
                    العودة لورشات المنهجية
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => allerA((index + 1) % DEFIS_TACHES_METHODO.length)}
                  className="btn btn-primary min-h-[44px] w-full px-5 text-xs sm:w-auto"
                >
                  {index + 1 < DEFIS_TACHES_METHODO.length
                    ? 'التعليمة التالية ←'
                    : 'إعادة من التعليمة 1'}
                </button>
              </div>
            </div>
          )}
        </article>
      )}

      {/* محتوى التبويب 2: رادار الأفعال الحِربائية */}
      {onglet === 'cameleons' && (
        <article className="carte p-5 sm:p-6" data-testid="radar-verbes-cameleons">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-mute">
            <span>{cameleon.referenceLivre}</span>
            <span className="font-extrabold text-forest">
              الفعل: «{cameleon.verbe}»
              {cameleonsReussis.includes(cameleon.id) ? ' · ✓ متقَن' : ''}
            </span>
          </div>

          <div className="mt-3 rounded-2xl border border-line bg-bg/75 p-3.5 text-xs leading-relaxed">
            <p className="font-black text-mute">موقع التعليمة داخل الموضوع:</p>
            <p className="mt-1 font-bold text-ink">{cameleon.contexteExercice}</p>
          </div>

          <blockquote className="font-naskh mt-3 rounded-2xl border border-forest/30 bg-sage-soft/30 p-4 text-base font-black leading-relaxed text-ink sm:text-lg">
            {optCamChoisie ? (
              <RubanAnatomieConsigne segments={analyseCameleon.segmentsAnatomie} />
            ) : (
              <>«{cameleon.consigne}»</>
            )}
          </blockquote>

          <p className="mt-4 text-xs font-extrabold text-ink">
            كيف يتغيّر معنى «{cameleon.verbe}» وهيكل إجابته في هذا السياق بالضبط؟
          </p>

          <div className="mt-2.5 space-y-2.5">
            {cameleon.options.map((opt) => {
              const estChoisi = choixCam === opt.id;
              const revelerBon = choixCam !== null && opt.estCorrect;
              const revelerFaux = estChoisi && !opt.estCorrect;
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={choixCam !== null}
                  onClick={() => choisirCameleon(opt.id)}
                  className={`flex min-h-[52px] w-full items-start gap-2.5 rounded-2xl border-2 px-4 py-3 text-right text-xs font-bold leading-relaxed transition sm:text-sm ${
                    revelerBon
                      ? 'border-forest bg-sage-soft/60 text-ink'
                      : revelerFaux
                        ? 'border-clay bg-clay/10 text-ink'
                        : 'border-line bg-paper text-ink hover:border-forest hover:bg-sage-soft/30'
                  }`}
                >
                  <span aria-hidden="true" className="font-black">
                    {revelerBon ? '✓' : revelerFaux ? '✕' : '•'}
                  </span>
                  <span className="flex-1">{opt.label}</span>
                </button>
              );
            })}
          </div>

          {optCamChoisie && (
            <div className="mt-4 space-y-3">
              <div
                role="status"
                className={`rounded-2xl border p-4 text-xs leading-relaxed sm:text-sm ${
                  optCamChoisie.estCorrect
                    ? 'border-forest/35 bg-sage-soft/50 text-ink'
                    : 'border-clay/35 bg-clay/10 text-ink'
                }`}
              >
                <p className={`font-black ${optCamChoisie.estCorrect ? 'text-forest' : 'text-clay'}`}>
                  {optCamChoisie.estCorrect
                    ? '✓ كشفتَ الوجه الحقيقي للفعل الحِربائي!'
                    : '✕ انخدعتَ بالشكل الظاهري للفعل:'}
                </p>
                <p className="mt-1 font-semibold text-ink-soft">{optCamChoisie.feedback}</p>
              </div>

              {/* نموذج الجواب على ورقة الباك + مبدّل دارجة/ورقة */}
              <div className="rounded-2xl border border-line bg-paper p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-black text-forest">
                    {modeLangueCam === 'papier'
                      ? 'نموذج الجواب على ورقة الباك'
                      : 'السرّ بالدارجة السريعة'}
                  </p>
                  <div className="inline-flex rounded-xl border border-line bg-bg p-0.5 text-[11px] font-extrabold">
                    <button
                      type="button"
                      onClick={() => setModeLangueCam('papier')}
                      className={`min-h-[32px] rounded-lg px-2.5 transition ${
                        modeLangueCam === 'papier'
                          ? 'bg-forest text-on-primary'
                          : 'text-ink-soft hover:text-ink'
                      }`}
                    >
                      صيغة الورقة
                    </button>
                    <button
                      type="button"
                      onClick={() => setModeLangueCam('darja')}
                      className={`min-h-[32px] rounded-lg px-2.5 transition ${
                        modeLangueCam === 'darja'
                          ? 'bg-forest text-on-primary'
                          : 'text-ink-soft hover:text-ink'
                      }`}
                    >
                      بالدارجة
                    </button>
                  </div>
                </div>

                {modeLangueCam === 'papier' ? (
                  <div className="mt-2.5 space-y-2 text-xs leading-relaxed">
                    <div className="space-y-1 rounded-xl border border-forest/25 bg-sage-soft/35 p-3 font-bold text-ink">
                      {cameleon.modelePapier.map((ligne, i) => (
                        <p key={i}>{ligne}</p>
                      ))}
                    </div>
                    <p className="font-semibold text-ink-soft">{cameleon.reglePapier}</p>
                  </div>
                ) : (
                  <p className="mt-2.5 text-xs font-semibold leading-relaxed text-ink sm:text-sm">
                    {cameleon.astuceDarja}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-col gap-2 sm:flex-row">
                  {!optCamChoisie.estCorrect && (
                    <button
                      type="button"
                      onClick={() => {
                        sonClic();
                        setChoixCam(null);
                      }}
                      className="btn btn-secondary min-h-[44px] w-full px-4 text-xs font-extrabold sm:w-auto"
                    >
                      أعد المحاولة ↻
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={onRetourHub}
                    className="btn btn-secondary min-h-[44px] w-full px-4 text-xs sm:w-auto"
                  >
                    العودة للخريطة
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => allerCameleon((idxCam + 1) % DEFIS_VERBES_CAMELEONS.length)}
                  className="btn btn-primary min-h-[44px] w-full px-5 text-xs sm:w-auto"
                >
                  {idxCam + 1 < DEFIS_VERBES_CAMELEONS.length
                    ? 'الفعل الحِربائي التالي ←'
                    : 'إعادة من الفعل 1'}
                </button>
              </div>
            </div>
          )}
        </article>
      )}
    </section>
  );
}
