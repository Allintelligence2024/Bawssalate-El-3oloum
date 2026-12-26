// الامتحان التجريبي (v0.9) — وضعية شاملة على نمط بكالوريا علوم تجريبية:
//   التمرين الأول · استرجاع المعارف    → 6 أسئلة اختيار من بنك التدريبات (2 لكل مجال).
//   التمرين الثاني · استغلال وثيقتين  → استقصاء موجَّه في 4 مراحل (سند · تحليل · ربط · استنتاج).
//
// قواعد التطبيق المضادة للقلق (مثل باقي التطبيق):
//   لا مؤقّت، لا نسبة مئوية، لا كشف للجواب قبل الإصابة. الخطأ = نغمة لطيفة + تشخيص مصنّف +
//   إعادة ترتيب الخيارات. النجاح المباشر → بطاقة كفاءة J+3 ؛ الخطأ أو الاستعانة → J+1.
//   كل خطأ يُسجَّل في سجلّ الأخطاء الذرّية (بلا كتابة الجواب الصحيح فيه أبدًا).

import { useState, useEffect } from 'react';
import type { BilanExamen, Etat } from '../types';
import type { ItemDrill } from '../data/drills/types';
import { chargerDomaine, composerJoueur } from '../utils/drills';
import { nb, formatChrono } from '../utils/dates';
import { sonFaux, sonJuste } from '../utils/son';
import type { Qualite } from '../utils/srs';
import { Clock } from 'lucide-react';
import { choisirEnqueteExamBlanc, type EnqueteBac } from '../data/enquetesBac';
import FocusShell from './FocusShell';
import { BdiLtr } from './BdiLtr';
import DocumentSvtVisuel from './methodologie/DocumentSvtVisuel';

interface Props {
  etat: Etat;
  onFermer: () => void;
  /** يُستدعى مرّة عند بلوغ شاشة الحصيلة — لمتابعة «موضوع واحد في الأسبوع» */
  onTermine?: (bilan: BilanExamen) => void;
  onItemReussi: (id: string, erreurs?: number) => void;
  onResultatKafaa: (
    key: string,
    qualite: Qualite,
    meta: { verbe: string; exercice: string; erreur: string },
  ) => void;
  onCarnetFaute: (f: { contexte: string; enonce: string; donne: string; diagnostic: string }) => void;
}

type Ecran = 'consignes' | 'chargement' | 'partie1' | 'partie2' | 'bilan';

const NB_QCM = 6;
const ETAPES_ENQUETE = [
  'استخراج من الوثيقة 1',
  'استخراج من الوثيقة 2',
  'العلاقة بين الوثيقتين',
  'الاستنتاج المبرَّر',
];
const GRILLE_BAREME = ['سند', 'تحليل', 'ربط', 'استنتاج'];

const REFAIRE = 'ليس الجواب الصحيح — أعد المحاولة. خذ وقتك، لا عجلة.';

/** دوران حتمي لخيارات السؤال: الجواب الصحيح لا يبقى دومًا في الموضع نفسه. */
function rotation(nbOptions: number, decalage: number): number[] {
  return Array.from({ length: nbOptions }, (_, k) => (k + decalage) % nbOptions);
}

/** اختيار 2 أسئلة لكل مجال: نُفضِّل غير المُجابة والمستوى الميسور، سقوطًا حتميًا على الكل. */
function choisirItems(items: ItemDrill[], reussis: Set<string>, n: number): ItemDrill[] {
  const accessibles = items.filter((i) => i.n !== 3);
  const base = accessibles.length >= n ? accessibles : items;
  return composerJoueur(base, reussis, n);
}

export default function ExamBlanc({
  etat,
  onFermer,
  onTermine,
  onItemReussi,
  onResultatKafaa,
  onCarnetFaute,
}: Props) {
  const [ecran, setEcran] = useState<Ecran>('consignes');
  const [fileQcm, setFileQcm] = useState<ItemDrill[]>([]);
  const [qIndex, setQIndex] = useState(0);
  const [qChoix, setQChoix] = useState<number | null>(null);
  const [qTentatives, setQTentatives] = useState(0);
  const [qRepondu, setQRepondu] = useState(false);
  const [qDirects, setQDirects] = useState(0);
  const [qFaux, setQFaux] = useState(0);

  const [etape, setEtape] = useState(0);
  const [rep, setRep] = useState<number | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [etapeFaite, setEtapeFaite] = useState(false);
  // المؤقّت الاختياري (P1.2، اختيار التلميذ وحده) : يُقاس الوقت المنقضي فقط — لا عدّ تنازلي،
  // لا إنذار، لا نسبة. يبدأ مع « ابدأ الامتحان » ويتوقّف عند الحصيلة. يُنظَّف عند مغادرة الشاشة.
  const [chronoActif, setChronoActif] = useState(false);
  const [chronoEnMarche, setChronoEnMarche] = useState(false);
  const [seconde, setSeconde] = useState(0);

  useEffect(() => {
    if (!chronoEnMarche) return;
    const id = setInterval(() => setSeconde((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [chronoEnMarche]);

  // État pour l'enquête dynamique (Lot 5C)
  const [enquete, setEnquete] = useState<EnqueteBac>(() => choisirEnqueteExamBlanc(etat));
  const [enqFaux, setEnqFaux] = useState(0);
  const [unitesFaibles, setUnitesFaibles] = useState<number[]>([]);
  const [kafaaEnvoyee, setKafaaEnvoyee] = useState(false);

  const reussis = new Set(Object.keys(etat.drills ?? {}));

  /** شارة الوقت المنقضي — تظهر في الشريط العلوي لـ FocusShell حين يكون المؤقّت مفعَّلًا. */
  const badgeChrono = chronoActif ? (
    <BdiLtr className="tnum rounded-lg border border-line bg-bg px-2 py-1 text-xs font-extrabold text-mute">
      {formatChrono(seconde)}
    </BdiLtr>
  ) : undefined;

  async function demarrerExamen(): Promise<void> {
    setEcran('chargement');
    const [d1, d2, d3] = await Promise.all([
      chargerDomaine(1),
      chargerDomaine(2),
      chargerDomaine(3),
    ]);
    const file = [
      ...choisirItems(d1, reussis, 2),
      ...choisirItems(d2, reussis, 2),
      ...choisirItems(d3, reussis, 2),
    ];
    setFileQcm(file);
    setEnquete(choisirEnqueteExamBlanc(etat));
    setQIndex(0);
    setQChoix(null);
    setQTentatives(0);
    setQRepondu(false);
    setQDirects(0);
    setQFaux(0);
    setEtape(0);
    setRep(null);
    setMessage(null);
    setEtapeFaite(false);
    setEnqFaux(0);
    setUnitesFaibles([]);
    setKafaaEnvoyee(false);
    setEcran('partie1');
    setSeconde(0);
    setChronoEnMarche(chronoActif);
  }

  function allerQcmSuivant(): void {
    if (qIndex + 1 >= fileQcm.length) {
      setEtape(0);
      setRep(null);
      setMessage(null);
      setEtapeFaite(false);
      setEcran('partie2');
      return;
    }
    setQIndex(qIndex + 1);
    setQChoix(null);
    setQTentatives(0);
    setQRepondu(false);
  }

  function validerQcm(): void {
    if (qChoix === null || qRepondu) return;
    const item = fileQcm[qIndex];
    // الجواب الصحيح في المصدر بالموضع 0؛ الدوران ينقله عند العرض.
    const decalage = (qIndex * 2 + qTentatives + 1) % item.o.length;
    const ordre = rotation(item.o.length, decalage);
    const bonneAffichee = ordre.indexOf(0);
    if (qChoix === bonneAffichee) {
      sonJuste();
      onItemReussi(item.id, qTentatives);
      if (qTentatives === 0) setQDirects(qDirects + 1);
      setQRepondu(true);
      setMessage(null);
      return;
    }
    sonFaux();
    setQFaux(qFaux + 1);
    if (!unitesFaibles.includes(item.u)) setUnitesFaibles([...unitesFaibles, item.u]);
    setQTentatives(qTentatives + 1);
    setQChoix(null);
    const texteFaux = item.o[ordre[qChoix]];
    onCarnetFaute({
      contexte: `الامتحان التجريبي · استرجاع المعارف · سؤال ${nb(qIndex + 1)}`,
      enonce: item.q,
      donne: texteFaux,
      diagnostic: REFAIRE,
    });
    setMessage(REFAIRE);
  }

  function validerEtape(): void {
    if (rep === null || etapeFaite) return;
    const e = enquete.etapes[etape];
    const decalage = (etape * 2 + (enqFaux % 3) + 1) % 3;
    const ordre = rotation(3, decalage);
    const bonneAffichee = ordre.indexOf(0);
    if (rep === bonneAffichee) {
      sonJuste();
      setEtapeFaite(true);
      setMessage(e.succes);
      return;
    }
    sonFaux();
    setEnqFaux(enqFaux + 1);
    const sourceChoisie = ordre[rep];
    setRep(null);
    onCarnetFaute({
      contexte: `الامتحان التجريبي · استغلال الوثيقتين · ${ETAPES_ENQUETE[etape]}`,
      enonce: e.question,
      donne: e.options[sourceChoisie],
      diagnostic: e.cible[sourceChoisie] ?? REFAIRE,
    });
    setMessage(e.cible[sourceChoisie] ?? REFAIRE);
  }

  function etapeSuivante(): void {
    if (etape + 1 >= enquete.etapes.length) {
      if (!kafaaEnvoyee) {
        setKafaaEnvoyee(true);
        const avecErreur = qFaux > 0 || enqFaux > 0;
        onResultatKafaa(`enquete:${enquete.unitId}:${enquete.id}`, avecErreur ? 2 : 5, {
          verbe: enquete.verbe,
          exercice: `الامتحان التجريبي · ${enquete.titre}`,
          erreur: enquete.erreur,
        });
      }
      setEcran('bilan');
      setChronoEnMarche(false);
      onTermine?.({
        date: new Date().toISOString(),
        secondes: seconde,
        chrono: chronoActif,
        qcm: fileQcm.length,
        directs: qDirects,
        erreursEnquete: enqFaux,
        unitesFaibles: [...unitesFaibles].sort((a, b) => a - b),
        enqueteId: enquete.id,
      });
      return;
    }
    setEtape(etape + 1);
    setRep(null);
    setMessage(null);
    setEtapeFaite(false);
  }

  // ───────────── الشاشات ─────────────

  if (ecran === 'consignes') {
    return (
      <FocusShell
        testId="exam-blanc-shell"
        titre="الامتحان السريع"
        onQuitter={onFermer}
        maxWidthClass="max-w-2xl"
      >
        <section data-testid="exam-blanc-start-card" className="card space-y-4 p-4 sm:p-5">
          <div>
            <h1 className="font-naskh text-xl font-black text-ink">الامتحان السريع</h1>
            <p className="mt-1 text-xs font-semibold text-mute">
              <BdiLtr>{nb(NB_QCM)}</BdiLtr> أسئلة معارف + استقصاء وثيقتين في{' '}
              <BdiLtr>10</BdiLtr> دقائق.
            </p>
          </div>

          <label className="flex min-h-[44px] cursor-pointer items-center justify-between gap-2 rounded-xl border border-line bg-bg/70 px-3.5 py-2 text-xs font-extrabold text-ink">
            <span className="inline-flex items-center gap-2">
              <Clock className="h-4 w-4 text-forest" aria-hidden="true" />
              <span>مؤقّت هادئ</span>
            </span>
            <input
              type="checkbox"
              checked={chronoActif}
              onChange={(e) => setChronoActif(e.target.checked)}
              className="h-4 w-4 accent-forest"
            />
          </label>

          <button
            type="button"
            data-testid="exam-blanc-start-btn"
            onClick={demarrerExamen}
            className="btn btn-primary min-h-[48px] w-full text-sm font-extrabold"
          >
            ابدأ الاختبار ←
          </button>
        </section>
      </FocusShell>
    );
  }

  if (ecran === 'chargement') {
    return (
      <FocusShell
        testId="exam-blanc-shell"
        titre="الامتحان التجريبي"
        onQuitter={onFermer}
        maxWidthClass="max-w-2xl"
      >
        <div className="py-16 text-center">
          <p className="text-sm font-bold text-mute">نُجهِّز أسئلة الامتحان…</p>
        </div>
      </FocusShell>
    );
  }

  if (ecran === 'partie1' && fileQcm.length > 0) {
    const item = fileQcm[qIndex];
    const decalage = (qIndex * 2 + qTentatives + 1) % item.o.length;
    const ordre = rotation(item.o.length, decalage);
    return (
      <FocusShell
        testId="exam-blanc-shell"
        titre="التمرين 1 · المعارف"
        progression={{ actuel: qIndex + 1, total: fileQcm.length }}
        onQuitter={onFermer}
        actionGauche={badgeChrono}
        maxWidthClass="max-w-2xl"
      >
        <section className="card p-5 sm:p-6">
            <h3 className="font-naskh text-lg font-bold leading-relaxed">{item.q}</h3>
            <div className="mt-4 grid gap-2" role="radiogroup" aria-label="خيارات السؤال">
              {ordre.map((src, aff) => {
                const choisi = qChoix === aff;
                const style = choisi
                  ? 'border-forest bg-sage text-forest-deep'
                  : 'border-line bg-paper text-ink-soft hover:border-sage';
                return (
                  <button
                    key={aff}
                    onClick={() => !qRepondu && setQChoix(aff)}
                    disabled={qRepondu}
                    className={`rounded-2xl border p-4 text-right text-sm transition ${style}`}
                  >
                    {item.o[src]}
                  </button>
                );
              })}
            </div>
            {message && !qRepondu && (
              <p className="mt-4 text-sm font-bold text-clay">{message}</p>
            )}
            {!qRepondu && (
              <button
                onClick={validerQcm}
                disabled={qChoix === null}
                className="btn btn-primary mt-5 w-full"
              >
                تحقَّق
              </button>
            )}
            {qRepondu && (
              <div className="mt-5">
                <p className="text-sm font-bold text-forest">إجابة صحيحة.</p>
                {item.e && (
                  <p className="mt-2 rounded-2xl bg-sage-soft p-3 text-sm leading-relaxed text-forest-deep">
                    {item.e}
                  </p>
                )}
                <button onClick={allerQcmSuivant} className="btn btn-primary mt-4 w-full">
                  {qIndex + 1 >= fileQcm.length
                    ? 'الانتقال إلى التمرين الثاني ←'
                    : 'السؤال التالي ←'}
                </button>
              </div>
            )}
        </section>
      </FocusShell>
    );
  }

  if (ecran === 'partie2') {
    const e = enquete.etapes[etape];
    const decalage = (etape * 2 + (enqFaux % 3) + 1) % 3;
    const ordre = rotation(3, decalage);
    const barreaux = [0, 1, 2, 3].map((k) => k < etape || (k === etape && etapeFaite));
    return (
      <FocusShell
        testId="exam-blanc-shell"
        titre="التمرين 2 · الوثائق"
        progression={{ actuel: etape + 1, total: enquete.etapes.length }}
        onQuitter={onFermer}
        actionGauche={badgeChrono}
        maxWidthClass="max-w-2xl"
      >
        <div className="space-y-3">
          <h2 className="font-naskh text-lg font-black">{enquete.titre}</h2>
          <p className="text-xs leading-relaxed text-mute">{enquete.situation}</p>

          {enquete.visuel && (
            <div className="mt-3">
              <DocumentSvtVisuel spec={enquete.visuel} />
            </div>
          )}

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-line bg-paper p-4">
              <p className="text-xs font-bold text-mute">{enquete.doc1.titre}</p>
              <p className="mt-2 text-sm leading-relaxed">{enquete.doc1.contenu}</p>
            </div>
            <div className="rounded-2xl border border-line bg-paper p-4">
              <p className="text-xs font-bold text-mute">{enquete.doc2.titre}</p>
              <p className="mt-2 text-sm leading-relaxed">{enquete.doc2.contenu}</p>
            </div>
          </div>

          {/* شريط تقدّم مراحل الاستقصاء الأربع */}
          <div className="mt-4 grid grid-cols-4 gap-2">
            {GRILLE_BAREME.map((g, k) => (
              <div
                key={g}
                className={`rounded-xl border p-2 text-center text-xs font-bold transition ${
                  barreaux[k]
                    ? 'border-forest bg-sage text-forest-deep'
                    : 'border-line bg-paper text-mute'
                }`}
              >
                {barreaux[k] ? '✓ ' : ''}
                {g}
              </div>
            ))}
          </div>

          <section className="card mt-6 p-6">
            <p className="text-sm text-mute">
              المرحلة {nb(etape + 1)} من {nb(enquete.etapes.length)} · {ETAPES_ENQUETE[etape]}
            </p>
            <h3 className="font-naskh mt-2 text-lg font-bold leading-relaxed">{e.question}</h3>
            <div className="mt-4 grid gap-2" role="radiogroup" aria-label="خيارات المرحلة">
              {ordre.map((src, aff) => {
                const choisi = rep === aff;
                const style = choisi
                  ? 'border-forest bg-sage text-forest-deep'
                  : 'border-line bg-paper text-ink-soft hover:border-sage';
                return (
                  <button
                    key={aff}
                    onClick={() => !etapeFaite && setRep(aff)}
                    disabled={etapeFaite}
                    className={`rounded-2xl border p-4 text-right text-sm transition ${style}`}
                  >
                    {e.options[src]}
                  </button>
                );
              })}
            </div>
            {message && (
              <p
                className={`mt-4 text-sm font-bold ${
                  etapeFaite ? 'text-forest' : 'text-clay'
                }`}
              >
                {message}
              </p>
            )}
            {!etapeFaite && (
              <div className="mt-5 grid gap-2">
                <button
                  onClick={validerEtape}
                  disabled={rep === null}
                  className="btn btn-primary w-full"
                >
                  تحقَّق
                </button>
              </div>
            )}
            {etapeFaite && (
              <button onClick={etapeSuivante} className="btn btn-primary mt-5 w-full">
                {etape + 1 >= enquete.etapes.length ? 'إنهاء الامتحان ←' : 'المرحلة التالية ←'}
              </button>
            )}
          </section>
        </div>
      </FocusShell>
    );
  }

  // الشاشة النهائية للامتحان السريع
  const totalFaux = qFaux + enqFaux;
  const toutJuste = totalFaux === 0;
  const barreauxFinaux = [0, 1, 2, 3].map((k) => k <= etape);
  return (
    <FocusShell
      testId="exam-blanc-shell"
      titre="نتيجة الامتحان"
      onQuitter={onFermer}
      maxWidthClass="max-w-2xl"
    >
      <section className="card p-6">
          <p className="eyebrow">نتيجة الامتحان التجريبي</p>
          <h2 className="font-naskh mt-2 text-2xl font-bold">أنهيت الامتحان</h2>
          <div className="mt-4 rounded-2xl bg-sage-soft p-4">
            <p className="text-sm leading-relaxed text-forest-deep">
              {toutJuste
                ? `أتقنت الامتحان دون خطأ: ${nb(qDirects)} من ${nb(
                    NB_QCM,
                  )} أسئلة الاسترجاع إجابة مباشرة، ودرجة البارم كاملة. تُجدول لك بطاقة كفاءة بعد 3 أيام.`
                : `كافحت وأتممت: ${nb(qDirects)} من ${nb(
                    NB_QCM,
                  )} أسئلة الاسترجاع كانت إجابة مباشرة. الأخطاء سُجِّلت في سجلّ الأخطاء لتراجعها، وتُجدول لك بطاقة كفاءة غدًا.`}
            </p>
          </div>
          <div className="mt-5">
            <p className="text-xs font-bold text-mute">درجة بارم التمرين الثاني</p>
            <div className="mt-2 grid grid-cols-4 gap-2">
              {GRILLE_BAREME.map((g, k) => (
                <div
                  key={g}
                  className={`rounded-xl border p-2 text-center text-xs font-bold ${
                    barreauxFinaux[k]
                      ? 'border-forest bg-sage text-forest-deep'
                      : 'border-line bg-paper text-mute'
                  }`}
                >
                  {barreauxFinaux[k] ? '✓ ' : ''}
                  {g}
                </div>
              ))}
            </div>
          </div>
          <div className="mt-6 grid gap-2">
            {chronoActif && (
              <p className="text-xs text-mute">⏱️ الوقت الذي استغرقته: {formatChrono(seconde)}</p>
            )}
            <button onClick={demarrerExamen} className="btn btn-ghost w-full">
              إعادة الامتحان
            </button>
            <button onClick={onFermer} className="btn btn-primary w-full">
              إنهاء
            </button>
          </div>
      </section>
    </FocusShell>
  );
}
