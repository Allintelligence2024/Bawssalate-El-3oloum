// التركيب الحرّ — داخل FocusShell الصافي:
// يبدأ مباشرة بكتابة الإجابة دون شاشة تمهيدية زائدة ← التقدير الذاتي ← المقارنة بالنموذج ← الخلاصة.

import { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';
import type { Qualite } from '../utils/srs';
import { nb } from '../utils/dates';
import {
  analyserTexteScientifique,
  extraireConceptsDepuisModele,
} from '../utils/analyseTexteScientifique';
import { UNITES } from '../data/programme';
import FocusShell from './FocusShell';
import BoussoleAideSheet from './BoussoleAideSheet';
import { ScientificText } from './BdiLtr';

function libelleUniteAr(uniteId: string): string {
  const norm = uniteId.trim().toLowerCase();
  const u = UNITES.find((x) => x.id === norm);
  if (u) return `الوحدة ${nb(u.numero)}`;
  const match = norm.match(/\d+/);
  return match ? `الوحدة ${nb(Number(match[0]))}` : uniteId;
}

interface Props {
  uniteId: string;
  sujet: string;
  question: string;
  modele: string[];
  pieges: string[];
  diagnostic: { id: string; ar: string };
  onResultatKafaa?: (
    key: string,
    qualite: Qualite,
    meta: { verbe: string; exercice: string; erreur: string },
  ) => void;
  onCarnetFaute?: (f: {
    contexte: string;
    enonce: string;
    donne: string;
    diagnostic: string;
  }) => void;
  onFermer: () => void;
}

type Etape = 'saisie' | 'auto' | 'modele' | 'resultat';
const ETAPES: Etape[] = ['saisie', 'auto', 'modele', 'resultat'];

const MIN_CARACTERES = 40;

export default function SyntheseLibre({
  uniteId,
  sujet,
  question,
  modele,
  pieges,
  diagnostic,
  onResultatKafaa,
  onCarnetFaute,
  onFermer,
}: Props) {
  const [etape, setEtape] = useState<Etape>('saisie');
  const [saisie, setSaisie] = useState('');
  const [cochees, setCochees] = useState<boolean[]>(() => modele.map(() => false));
  const [piegeEvite, setPiegeEvite] = useState<boolean | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [enregistre, setEnregistre] = useState(false);

  const conceptsModele = useMemo(() => extraireConceptsDepuisModele(modele), [modele]);
  const rapportLocal = useMemo(
    () =>
      analyserTexteScientifique(saisie, conceptsModele, {
        exigerStructureComplete: false,
      }),
    [saisie, conceptsModele],
  );

  const nbCochees = cochees.filter(Boolean).length;
  const indexEtape = ETAPES.indexOf(etape);
  const reponseFkh = pieges.length === 0 ? true : piegeEvite;

  function allerAuto() {
    if (saisie.trim().length < MIN_CARACTERES) {
      setNote('اكتب فقرة قصيرة على الأقل قبل الانتقال إلى التقدير الذاتي.');
      return;
    }
    setNote(null);
    setEtape('auto');
  }

  function allerModele() {
    if (reponseFkh === null) {
      setNote('أجب أولًا: هل وقعت في أحد الفخاخ؟');
      return;
    }
    setNote(null);
    setEtape('modele');
  }

  function terminer() {
    if (!enregistre) {
      setEnregistre(true);
      const complet = nbCochees === modele.length && reponseFkh === true;
      onResultatKafaa?.(`synthese${uniteId}`, complet ? 5 : 3, {
        verbe: 'ركّب',
        exercice: sujet,
        erreur: diagnostic.ar,
      });
      if (!complet) {
        onCarnetFaute?.({
          contexte: `التركيب الحرّ · ${uniteId}`,
          enonce: question,
          donne: saisie.trim().slice(0, 160) + (saisie.trim().length > 160 ? '…' : ''),
          diagnostic: diagnostic.id,
        });
      }
    }
    setEtape('resultat');
  }

  return (
    <FocusShell
      titre={`التركيب الحرّ · ${libelleUniteAr(uniteId)}`}
      progression={{ actuel: indexEtape + 1, total: ETAPES.length }}
      onQuitter={onFermer}
      testId="synthese-libre"
    >
      {etape === 'saisie' && (
        <section className="card p-4 sm:p-5">
          <h2 className="font-naskh text-base font-extrabold leading-snug text-ink">
            <ScientificText text={sujet} />
          </h2>
          <p className="mt-2 rounded-xl border border-forest/25 bg-sage-soft/35 p-3 text-sm font-bold leading-relaxed text-ink">
            <ScientificText text={question} />
          </p>
          <div className="mt-3">
            <BoussoleAideSheet
              labelChip="خطة التركيب"
              dataPersonnalisee={{
                verbeLabel: 'التركيب الحرّ',
                typeTache: 'complexe',
                libelleTache: 'مهمة مركّبة',
                etapes: [
                  'استخرج المعطيات الأساسية من السند والوثائق.',
                  'اربط بين الآليات العلمية بعلاقات سببية واضحة.',
                  'اختم باستنتاج مباشر يجيب عن المشكل المطروح.',
                ],
                piege: pieges[0] ?? 'تجنّب سرد المصطلحات دون ربط سببي منطقي.',
              }}
              testId="synthese-boussole-aide"
            />
          </div>
          <label className="mt-3 block">
            <span className="sr-only">إجابتك العلمية</span>
            <textarea
              value={saisie}
              onChange={(e) => setSaisie(e.target.value)}
              rows={8}
              dir="rtl"
              spellCheck={false}
              className="w-full rounded-2xl border border-line bg-bg p-3.5 text-sm leading-relaxed text-ink focus:border-forest focus:outline-none"
              placeholder="ابدأ بالسند، ثم التحليل، ثم الربط، ثم الاستنتاج…"
            />
          </label>
          <div className="mt-1.5 flex items-center justify-between text-xs text-mute">
            <span className="tnum">{nb(saisie.trim().length)} حرفًا</span>
            {note && <span className="font-bold text-clay">{note}</span>}
          </div>
          <button
            type="button"
            onClick={allerAuto}
            className="btn btn-primary mt-4 min-h-[46px] w-full text-sm font-extrabold"
          >
            انتهيت — إلى التقدير الذاتي ←
          </button>
        </section>
      )}

      {etape === 'auto' && (
        <section className="card space-y-4 p-4 sm:p-5">
          <div className="rounded-xl border border-forest/30 bg-sage-soft/35 p-3 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-extrabold text-forest">
                {nb(rapportLocal.presents)} من {nb(rapportLocal.totalConcepts)} مفاهيم مرصودة
              </span>
              <span className="tnum font-bold text-mute">
                {nb(rapportLocal.nbMots)} كلمة ·{' '}
                {nb(rapportLocal.structure.connecteursTrouves.length)} روابط
              </span>
            </div>
            {rapportLocal.estHachou && (
              <p className="mt-1.5 flex items-center gap-1.5 font-bold text-clay">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>تجنّب سرد المصطلحات بفواصل؛ اربطها في جمل سببية.</span>
              </p>
            )}
          </div>

          <div className="rounded-xl border border-line bg-bg p-3 text-xs leading-relaxed text-ink whitespace-pre-wrap">
            {saisie.trim()}
          </div>

          <div className="space-y-2">
            {modele.map((item, i) => {
              const detecte = rapportLocal.concepts[i]?.present;
              return (
                <label
                  key={i}
                  className={`flex items-start gap-2.5 rounded-xl border p-3 text-xs leading-relaxed ${
                    detecte ? 'border-forest/35 bg-sage-soft/25' : 'border-line bg-paper'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={cochees[i]}
                    onChange={(e) =>
                      setCochees((prev) => prev.map((v, k) => (k === i ? e.target.checked : v)))
                    }
                    className="mt-0.5 h-4 w-4 rounded border-line"
                  />
                  <div className="min-w-0 flex-1">
                    <span className="block font-semibold text-forest-deep">{item}</span>
                    <span
                      className={`mt-1 inline-flex items-center gap-1 text-[11px] font-extrabold ${
                        detecte ? 'text-forest' : 'text-clay'
                      }`}
                    >
                      {detecte ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>موجود في نصّك</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>تحقّق هل ذكرته</span>
                        </>
                      )}
                    </span>
                  </div>
                </label>
              );
            })}
          </div>

          {pieges.length > 0 && (
            <div className="rounded-xl border border-clay/30 bg-clay/5 p-3.5">
              <p className="text-xs font-extrabold text-clay">هل وقعت في أحد هذه الفخاخ؟</p>
              <ul className="mt-1.5 list-disc space-y-1 pr-4 text-xs leading-relaxed text-ink">
                {pieges.map((p, i) => (
                  <li key={i}>{p}</li>
                ))}
              </ul>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => setPiegeEvite(true)}
                  className={`btn flex-1 text-xs ${piegeEvite === true ? 'btn-primary' : 'btn-secondary'}`}
                >
                  لا، تجنّبتها
                </button>
                <button
                  type="button"
                  onClick={() => setPiegeEvite(false)}
                  className={`btn flex-1 text-xs ${piegeEvite === false ? 'btn-primary' : 'btn-secondary'}`}
                >
                  نعم، وقعت في أحدها
                </button>
              </div>
            </div>
          )}

          {note && <p className="text-xs font-bold text-clay">{note}</p>}

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setEtape('saisie')}
              className="btn btn-secondary min-h-[44px] px-4 text-xs"
            >
              تعديل
            </button>
            <button
              type="button"
              onClick={allerModele}
              className="btn btn-primary min-h-[44px] flex-1 text-xs font-extrabold"
            >
              قارن بالنموذج ←
            </button>
          </div>
        </section>
      )}

      {etape === 'modele' && (
        <section className="card space-y-4 p-4 sm:p-5">
          <ol className="list-decimal space-y-2 pr-5 text-sm leading-relaxed text-forest-deep">
            {modele.map((item, i) => (
              <li key={i} className={cochees[i] ? '' : 'font-bold text-clay'}>
                {item}
                {!cochees[i] && (
                  <span className="mr-2 text-xs font-normal text-mute">— ناقص</span>
                )}
              </li>
            ))}
          </ol>
          <div className="rounded-xl border border-clay/30 bg-clay/5 p-3.5 text-xs">
            <p className="font-extrabold text-clay">الخطأ الجوهري المراقَب</p>
            <p className="mt-1 text-ink">{diagnostic.ar}</p>
          </div>
          <button
            type="button"
            onClick={terminer}
            className="btn btn-primary min-h-[46px] w-full text-sm font-extrabold"
          >
            إنهاء وتسجيل البطاقة
          </button>
        </section>
      )}

      {etape === 'resultat' && (
        <section className="card space-y-4 p-4 sm:p-5">
          <div className="rounded-xl bg-sage-soft/50 p-4 text-sm leading-relaxed text-forest-deep">
            <p className="font-extrabold">تمّ. كتبتَ بنفسك وقارنتَ بنفسك.</p>
            <p className="mt-1.5 text-xs">
              أشّرت على {nb(nbCochees)} من {nb(modele.length)} عناصر الشبكة.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setEtape('modele')}
              className="btn btn-secondary min-h-[44px] flex-1 text-xs"
            >
              عرض النموذج
            </button>
            <button
              type="button"
              onClick={onFermer}
              className="btn btn-primary min-h-[44px] flex-1 text-xs font-extrabold"
            >
              إنهاء
            </button>
          </div>
        </section>
      )}
    </FocusShell>
  );
}
