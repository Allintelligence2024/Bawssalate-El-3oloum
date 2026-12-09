// الحزام 2 (Belt 2) — تركيب لبنات جواب البكالوريا باللمس (بلا كتابة متعبة على الهاتف)
// يتكامل ضمن سلّم الأحزمة الثلاثة: الحزام 1 (اكتشفه 30ث) ← الحزام 2 (ركّبه 60ث) ← الحزام 3 (ورقة وقلم 0.25ن)

import { useMemo, useState } from 'react';
import { CheckCircle2, RotateCcw, ShieldAlert, Sparkles } from 'lucide-react';
import {
  DEFIS_BRIQUES_REPONSE,
  validerAssemblageBriques,
  type CompetenceBrique,
  type DefiBriquesReponse,
} from '../../data/methodologie/briquesReponse';
import {
  enregistrerFuite,
  enregistrerReparationFuite,
} from '../../utils/radarFuites';
import { nb } from '../../utils/dates';
import { sonClic, sonFaux, sonJuste } from '../../utils/son';
import { BdiLtr, ScientificText } from '../BdiLtr';

interface Props {
  reussis: string[];
  onReussi: (id: string) => void;
  /** انتقال سريع نحو الحزام 1 (التعرّف السريع) */
  onAllerBelt1?: () => void;
  /** انتقال سريع نحو الحزام 3 (ورقة وقلم / عين المصحّح 0.25ن) */
  onAllerBelt3?: () => void;
  competenceInitiale?: CompetenceBrique;
}

const COMPETENCES: CompetenceBrique[] = ['حلّل', 'فسّر', 'صادق', 'نص علمي'];

export default function AtelierBriquesReponse({
  reussis,
  onReussi,
  onAllerBelt1,
  onAllerBelt3,
  competenceInitiale,
}: Props) {
  const indexDepart = competenceInitiale
    ? Math.max(0, DEFIS_BRIQUES_REPONSE.findIndex((d) => d.competence === competenceInitiale))
    : 0;
  const [idxDefi, setIdxDefi] = useState<number>(indexDepart);
  const [selectionIds, setSelectionIds] = useState<string[]>([]);
  const [verifie, setVerifie] = useState<boolean>(false);
  const [modeVoix, setModeVoix] = useState<'darja' | 'papier'>('darja');

  const defi: DefiBriquesReponse = DEFIS_BRIQUES_REPONSE[idxDefi] ?? DEFIS_BRIQUES_REPONSE[0];
  const dejaReussi = reussis.includes(defi.id);

  const briqueParId = useMemo(
    () => new Map(defi.briques.map((b) => [b.id, b])),
    [defi.briques],
  );

  const resultat = useMemo(
    () => (verifie ? validerAssemblageBriques(defi, selectionIds) : null),
    [verifie, defi, selectionIds],
  );

  function changerDefi(nouvelIdx: number) {
    sonClic();
    setIdxDefi(nouvelIdx);
    setSelectionIds([]);
    setVerifie(false);
  }

  function basculerBrique(id: string) {
    sonClic();
    setVerifie(false);
    setSelectionIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }

  function reinitialiser() {
    sonClic();
    setSelectionIds([]);
    setVerifie(false);
  }

  function verifierAssemblage() {
    if (selectionIds.length === 0) return;
    const res = validerAssemblageBriques(defi, selectionIds);
    setVerifie(true);

    if (res.valide) {
      sonJuste();
      onReussi(defi.id);
      enregistrerReparationFuite(
        defi.competence === 'نص علمي'
          ? 'lacunes_texte_scientifique'
          : 'analyse_vs_interpretation',
      );
    } else {
      sonFaux();
      for (const bucket of res.bucketsTouches) {
        enregistrerFuite(bucket, 'briques_belt2', `${defi.competence}: ${defi.sourceBac}`);
      }
    }
  }

  return (
    <section
      className="space-y-4"
      aria-label="الحزام 2: تركيب لبنات جواب البكالوريا"
      data-testid="atelier-briques-reponse"
    >
      {/* شريط سلّم الأحزمة الثلاثة (Belt 1 ← Belt 2 ← Belt 3) */}
      <div className="carte border-forest/30 bg-sage-soft/30 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-extrabold text-forest">
            سلّم ردّة الفعل المنهجية · بلا كتابة على الهاتف
          </span>
          <span className="tnum font-extrabold text-ink-soft">
            متقَن:{' '}
            <BdiLtr>
              {nb(reussis.length)} / {nb(DEFIS_BRIQUES_REPONSE.length)}
            </BdiLtr>
          </span>
        </div>

        <div className="mt-2.5 grid grid-cols-3 gap-1.5 rounded-xl border border-line bg-paper p-1 text-[11px] font-extrabold">
          <button
            type="button"
            onClick={() => onAllerBelt1?.()}
            disabled={!onAllerBelt1}
            className="min-h-[38px] rounded-lg px-2 text-ink-soft transition hover:bg-cream hover:text-forest disabled:opacity-60"
          >
            1. اكتشفه · 30ث
          </button>
          <div
            aria-current="step"
            className="flex min-h-[38px] items-center justify-center rounded-lg bg-forest px-2 text-center text-paper"
          >
            2. ركّبه · 60ث
          </div>
          <button
            type="button"
            onClick={() => onAllerBelt3?.()}
            disabled={!onAllerBelt3}
            className="min-h-[38px] rounded-lg px-2 text-ink-soft transition hover:bg-cream hover:text-forest disabled:opacity-60"
          >
            3. ورقة وقلم · 2د
          </button>
        </div>

        <h2 className="font-naskh mt-3 text-lg font-black text-ink sm:text-xl">
          ركّب فقرة 20/20 باللمس في 45 ثانية
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-ink-soft">
          انقر على اللبنات العلمية بالترتيب الصحيح لتبني جوابًا وزاريًا متكاملًا، وتجنّب لبنات الفخّ
          المخادعة وسطها.
        </p>

        {/* مبدّل المهارات الأربع الكبرى (حلّل · فسّر · صادق · نص علمي) */}
        <div
          className="mt-3 grid grid-cols-4 gap-1.5"
          role="tablist"
          aria-label="اختيار مهارة البكالوريا"
        >
          {COMPETENCES.map((comp) => {
            const idx = DEFIS_BRIQUES_REPONSE.findIndex((d) => d.competence === comp);
            if (idx < 0) return null;
            const d = DEFIS_BRIQUES_REPONSE[idx];
            const actif = idx === idxDefi;
            const fait = reussis.includes(d.id);
            return (
              <button
                key={comp}
                type="button"
                role="tab"
                aria-selected={actif}
                data-testid={`tab-brique-${comp}`}
                onClick={() => changerDefi(idx)}
                className={`min-h-[42px] rounded-xl border px-2 text-xs font-extrabold transition ${
                  actif
                    ? 'border-forest bg-forest text-paper'
                    : fait
                      ? 'border-forest/40 bg-paper text-forest'
                      : 'border-line bg-paper text-ink-soft hover:border-forest/40'
                }`}
              >
                {fait && !actif ? '✓ ' : ''}
                {comp}
              </button>
            );
          })}
        </div>
      </div>

      {/* بطاقة التعليمة والسياق */}
      <article className="carte p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-mute">
          <span>
            {defi.uniteLabel} · {defi.sourceBac}
          </span>
          {dejaReussi && <span className="font-extrabold text-forest">✓ متقَن</span>}
        </div>

        <h3 className="font-naskh mt-1.5 text-base font-black leading-relaxed text-ink sm:text-lg">
          <ScientificText text={defi.consigne} />
        </h3>
        <p className="mt-1 text-xs leading-relaxed text-ink-soft">
          <span className="font-extrabold text-forest">معطى الوثيقة: </span>
          <ScientificText text={defi.contexteCourt} />
        </p>

        {/* مساحة بناء الفقرة المختارة (ورقة الإجابة الحيّة) */}
        <div
          className="mt-4 rounded-2xl border border-forest/25 bg-cream/60 p-3.5"
          data-testid="zone-paragraphe-briques"
        >
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-extrabold text-forest">
              فقرتك على ورقة الإجابة (
              <BdiLtr>
                {nb(selectionIds.length)} / {nb(defi.ordreExact.length)}
              </BdiLtr>{' '}
              لبنات مطلوبة)
            </span>
            {selectionIds.length > 0 && (
              <button
                type="button"
                onClick={reinitialiser}
                className="inline-flex min-h-[32px] items-center gap-1 rounded-lg px-2 text-[11px] font-extrabold text-mute hover:text-ink"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>أفرغ</span>
              </button>
            )}
          </div>

          {selectionIds.length === 0 ? (
            <p className="mt-2.5 text-xs text-mute">
              اضغط على اللبنة الأولى أسفله لتبدأ بناء الفقرة بالترتيب المنهجي...
            </p>
          ) : (
            <ol className="mt-2.5 space-y-2">
              {selectionIds.map((id, pos) => {
                const b = briqueParId.get(id);
                if (!b) return null;
                const estPiegeMontre = verifie && b.estPiege;
                const estBienPlacee =
                  verifie && !b.estPiege && defi.ordreExact[pos] === id;
                return (
                  <li key={id}>
                    <button
                      type="button"
                      onClick={() => basculerBrique(id)}
                      className={`flex w-full items-start gap-2.5 rounded-xl border p-2.5 text-right text-xs leading-relaxed transition ${
                        estPiegeMontre
                          ? 'border-clay bg-clay/10 text-ink'
                          : estBienPlacee
                            ? 'border-forest bg-sage-soft/50 text-ink'
                            : 'border-line bg-paper text-ink hover:border-clay/50'
                      }`}
                    >
                      <span
                        className={`tnum mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[11px] font-black ${
                          estPiegeMontre
                            ? 'bg-clay text-white'
                            : 'bg-forest text-paper'
                        }`}
                      >
                        {nb(pos + 1)}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold">
                          <ScientificText text={b.texte} />
                        </p>
                        {estPiegeMontre && b.raisonPiege && (
                          <p className="mt-1 font-extrabold text-clay">✕ {b.raisonPiege}</p>
                        )}
                        {verifie && !b.estPiege && (
                          <p className="mt-0.5 text-[11px] font-extrabold text-forest">
                            {estBienPlacee ? `✓ ${b.role}` : `↕ موضعها الصحيح مختلف (${b.role})`}
                          </p>
                        )}
                      </div>
                      <span className="shrink-0 text-[11px] font-bold text-mute">حذف</span>
                    </button>
                  </li>
                );
              })}
            </ol>
          )}
        </div>

        {/* بنك اللبنات المتاحة للنقر (صحيحة + فخاخ) */}
        <div className="mt-4">
          <p className="mb-2 text-xs font-extrabold text-ink">
            اضغط اللبنات الصحيحة بالترتيب (احذر لبنات الفخّ!):
          </p>
          <div className="grid gap-2">
            {defi.briques.map((b) => {
              const choisie = selectionIds.includes(b.id);
              return (
                <button
                  key={b.id}
                  type="button"
                  data-testid={`brique-item-${b.id}`}
                  data-piege={b.estPiege ? 'true' : 'false'}
                  onClick={() => basculerBrique(b.id)}
                  aria-pressed={choisie}
                  className={`min-h-[48px] rounded-xl border p-3 text-right text-xs font-semibold leading-relaxed transition ${
                    choisie
                      ? 'border-forest/40 bg-sage-soft/35 text-mute line-through'
                      : 'border-line bg-paper text-ink hover:border-forest hover:bg-sage-soft/20'
                  }`}
                >
                  <ScientificText text={b.texte} />
                </button>
              );
            })}
          </div>
        </div>

        {/* زر الفحص الفوري */}
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            data-testid="btn-verifier-briques"
            onClick={verifierAssemblage}
            disabled={selectionIds.length === 0}
            className="btn btn-primary min-h-[46px] flex-1 gap-1.5 text-xs font-extrabold disabled:opacity-45 sm:text-sm"
          >
            <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>افحص فقرتي بسلم الوزارة</span>
          </button>
        </div>

        {/* نتيجة التقييم */}
        {resultat && (
          <div
            role="status"
            data-testid="briques-feedback"
            data-valide={resultat.valide ? 'true' : 'false'}
            className={`mt-4 rounded-2xl border p-4 ${
              resultat.valide
                ? 'border-forest/45 bg-sage-soft/50'
                : 'border-clay/45 bg-clay/10'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p
                className={`inline-flex items-center gap-1.5 text-sm font-black ${
                  resultat.valide ? 'text-forest' : 'text-clay'
                }`}
              >
                {resultat.valide ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                ) : (
                  <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
                )}
                <span>{resultat.valide ? 'تركيب 20/20 وزاري!' : 'تحتاج تعديلًا بسيطًا'}</span>
              </p>
              <span className="tnum font-naskh text-base font-black text-ink">
                <BdiLtr>{resultat.noteSur20.toFixed(1)} / 20</BdiLtr>
              </span>
            </div>

            <p className="mt-1.5 text-xs font-semibold leading-relaxed text-ink">
              {resultat.message}
            </p>

            {resultat.valide && (
              <div className="mt-3 rounded-xl border border-line bg-paper p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-black text-forest">
                    قاعدة ردّة الفعل لـ «{defi.competence}»
                  </span>
                  <div className="inline-flex rounded-lg border border-line bg-bg p-0.5 text-[11px] font-extrabold">
                    <button
                      type="button"
                      onClick={() => setModeVoix('darja')}
                      className={`rounded-md px-2 py-0.5 ${
                        modeVoix === 'darja' ? 'bg-forest text-paper' : 'text-ink-soft'
                      }`}
                    >
                      بالدارجة
                    </button>
                    <button
                      type="button"
                      onClick={() => setModeVoix('papier')}
                      className={`rounded-md px-2 py-0.5 ${
                        modeVoix === 'papier' ? 'bg-forest text-paper' : 'text-ink-soft'
                      }`}
                    >
                      على الورقة
                    </button>
                  </div>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-ink-soft">
                  {modeVoix === 'darja' ? defi.astuceDarja : defi.reglePapier}
                </p>

                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => changerDefi((idxDefi + 1) % DEFIS_BRIQUES_REPONSE.length)}
                    className="btn btn-primary min-h-[40px] flex-1 text-xs font-extrabold"
                  >
                    المهارة التالية ←
                  </button>
                  {onAllerBelt3 && (
                    <button
                      type="button"
                      onClick={onAllerBelt3}
                      className="btn btn-secondary min-h-[40px] px-3.5 text-xs font-extrabold"
                    >
                      الحزام 3: صحّح بقلم أحمر
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </article>
    </section>
  );
}
