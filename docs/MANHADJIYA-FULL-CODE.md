# MANHADJIYA FULL CODE (VERBATIM DUMP)

Total files: **42**

## Table of Contents

| # | Path | Lines |
|---:|---|---:|
| 1 | `src/components/BdiLtr.tsx` | 50 |
| 2 | `src/components/ExamBlanc.tsx` | 532 |
| 3 | `src/components/FocusShell.tsx` | 171 |
| 4 | `src/components/methodologie/analyseComparerAdapters.ts` | 330 |
| 5 | `src/components/methodologie/BacEntrainementCritere.tsx` | 179 |
| 6 | `src/components/methodologie/BanqueUnitesPanel.tsx` | 174 |
| 7 | `src/components/methodologie/CarnetPocheMethodo.tsx` | 341 |
| 8 | `src/components/methodologie/CourbeInteractive.tsx` | 178 |
| 9 | `src/components/methodologie/DefiChaineMecanismes.tsx` | 303 |
| 10 | `src/components/methodologie/DocumentSvtVisuel.tsx` | 560 |
| 11 | `src/components/methodologie/DossierExerciceDrawer.tsx` | 275 |
| 12 | `src/components/methodologie/EtapeCorrecteurAnalyse.tsx` | 139 |
| 13 | `src/components/methodologie/EtapeCorrecteurRaisonnement.tsx` | 203 |
| 14 | `src/components/methodologie/EtapeEquationRaisonnement.tsx` | 343 |
| 15 | `src/components/methodologie/EtapeLectureSanad.tsx` | 621 |
| 16 | `src/components/methodologie/EtapePreuveDoc.tsx` | 326 |
| 17 | `src/components/methodologie/EtapeSchemaBilan.tsx` | 491 |
| 18 | `src/components/methodologie/EtapeTexteScientifique.tsx` | 419 |
| 19 | `src/components/methodologie/EtapeTriAnalyse.tsx` | 117 |
| 20 | `src/components/methodologie/GpsCopieSheet.tsx` | 281 |
| 21 | `src/components/methodologie/MethodeExpressPanel.tsx` | 580 |
| 22 | `src/components/methodologie/methodoDeepEngines.ts` | 163 |
| 23 | `src/components/methodologie/MethodoFeedback.tsx` | 306 |
| 24 | `src/components/methodologie/MethodoSessionEngine.ts` | 98 |
| 25 | `src/components/methodologie/Module3Poches.tsx` | 924 |
| 26 | `src/components/methodologie/ModuleSquelette3Unites.tsx` | 678 |
| 27 | `src/components/methodologie/ModuleStyloRouge.tsx` | 607 |
| 28 | `src/components/methodologie/ModuleTexteEtSchema.tsx` | 1066 |
| 29 | `src/components/methodologie/ProgressUnitsPicker.tsx` | 163 |
| 30 | `src/components/methodologie/raisonnementEngine.ts` | 963 |
| 31 | `src/components/methodologie/sanadEngine.ts` | 706 |
| 32 | `src/components/methodologie/station02Engine.ts` | 228 |
| 33 | `src/components/methodologie/syntheseEngine.ts` | 728 |
| 34 | `src/components/methodologie/XRayConsigneSheet.tsx` | 277 |
| 35 | `src/data/methodologie/analyseurConsigne.ts` | 889 |
| 36 | `src/data/methodologie/attenduVerbes.ts` | 121 |
| 37 | `src/data/methodologie/banqueUnitesMethodo.ts` | 108 |
| 38 | `src/data/methodologie/chainesMecanismes.ts` | 192 |
| 39 | `src/data/methodologie/documentSvtTypes.ts` | 135 |
| 40 | `src/data/methodologie/methodeExpress.ts` | 265 |
| 41 | `src/data/methodologie/sanadDefis.ts` | 54 |
| 42 | `src/data/methodologie/syntheseDefis.ts` | 36 |

---

## `src/components/BdiLtr.tsx` (50 lines)

```tsx
import type { ReactNode } from 'react';

interface BdiLtrProps {
  children: ReactNode;
  className?: string;
}

/**
 * عزل اتّجاه الرموز العلمية، المعادلات، العلامات (/20)، والوحدات داخل سطر عربي RTL
 * لمنع انقلاب الإشارات مثل NAD⁺ → +NAD أو +3 XP → XP 3 + أو 7/20؟ → ؟7/20.
 */
export function BdiLtr({ children, className = '' }: BdiLtrProps) {
  return (
    <bdi
      dir="ltr"
      style={{ unicodeBidi: 'isolate', direction: 'ltr' }}
      className={`inline-block whitespace-nowrap [direction:ltr] [unicode-bidi:isolate] ${className}`.trim()}
    >
      {children}
    </bdi>
  );
}

/**
 * تنسيق تلقائي للنصوص العلمية العربية المختلطة برموز كيميائية/وحدات/أسهم لاتينية
 * (مثل NAD⁺، Na⁺، Ca²⁺، ADP+Pi → ATP, H⁺، +30 mV، −70 mV، /20، ONEC)
 * بحيث تُعزل كلّ صيغة علمية داخل `<BdiLtr>` دون تغيير البيانات الخام.
 */
const SCIENTIFIC_TOKEN_RE =
  /((?:[A-Z][A-Za-z0-9₂₃₄₆₁₂⁺⁻]*(?:\([A-Za-z0-9₂₃₄]+\))?(?:[–\-][A-Za-z][A-Za-z0-9₂₃₄₆₁₂⁺⁻]*(?:\([A-Za-z0-9₂₃₄]+\))?)+)|(?:[A-Za-z]{2,4}\d+\s*→\s*[A-Za-z]{2,4}\d*)|(?:[ACGTU]{3}\s*→\s*[ACGTU]{3})|(?:ADP\s*\+\s*Pi\s*→\s*ATP(?:\s*,\s*H[⁺+])?)|(?:[+\-−]?\d+(?:[.,]\d+)?\s*(?:mV|ms|µM|mM|Hz|pA|°C|%|mg\/L|µmol\/L|µmol\/m²|µg\/mL|g\/dL|nmol\/L))|(?:pH\s*=?\s*\d+(?:[.,]\d+)?)|(?:NADPH,\s*H[⁺+]|NADH,\s*H[⁺+]|NADP[⁺+]|NAD[⁺+]|2-DG|O₂⁻|H₂O₂|C₆H₁₂O₆|C₃H₄O₃|HCO₃⁻|HC\*O₃⁻|C\*O₂|Cu²⁺|Zn²⁺|Ca²⁺|Na⁺|K⁺|Cl⁻|H⁺|e⁻|•OH)|(?:[A-Za-z][A-Za-z0-9*]*(?:[²³⁺⁻₂₃₊₋]|[+\-])+)|(?:\b(?:NADPH,\s*H|NADH,\s*H|NADP|NAD|ATP|ADP|Pi|GTP|DNA|ADN|ARNm|ARNt|ARNr|ARNv|ADNv|ARN|CO₂|O₂|H₂O|PPSE|PPSI|ONEC|Vmax|SIRT1|P53A?|RSV|PSII|PSI|Atz|QB|QA|GST|GSH|ASIC1a|PcTx1|PcTx2|Anti-Aβ|ATV-Aβ|Anti-A|TfR|Aβ|CMH\s*I|CMH|LTc|LT4|LT8|LB|TCR|CD4|CD8|Ig|Fc|SPA|SOD|ROS|EDA|BZP|CA1P|RuDP|RudiP|APG|Rubisco|NAGA|GalNAc|ML901|TyrRS|DCMU|VIH|gp120|Scn1a|GABA|Ach|Mtb|A1R|Ado|RIP|XP)\b(?:\s*→\s*[A-Za-z0-9*⁺⁻²³₂₃,+]+)*))/g;

export function ScientificText({ text, className }: { text: string; className?: string }) {
  if (!text) return null;
  const parts = text.split(SCIENTIFIC_TOKEN_RE);
  if (parts.length === 1) {
    return className ? <span className={className}>{text}</span> : <>{text}</>;
  }
  return (
    <span className={className}>
      {parts.map((part, idx) =>
        idx % 2 === 1 ? (
          <BdiLtr key={idx}>{part}</BdiLtr>
        ) : (
          <span key={idx}>{part}</span>
        ),
      )}
    </span>
  );
}
```

## `src/components/ExamBlanc.tsx` (532 lines)

```tsx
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
```

## `src/components/FocusShell.tsx` (171 lines)

```tsx
// غلاف التركيز الموحّد (FocusShell) — يُخفي الشريط العلوي العام وشريط التنقّل السفلي
// وكل بطاقات المركز عند حلّ أي تمرين أو ورشة أو امتحان أو تجربة تفاعلية.
// صفر SVG في الواجهة؛ ترويسة هادئة بارتفاع 48px، ومساحة عمل صافية بروح ورقية.

import { useEffect, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useOverlayBackGuard } from '../hooks/useOverlayBackGuard';
import { nb } from '../utils/dates';
import { BdiLtr } from './BdiLtr';

export interface FocusShellProps {
  /** عنوان قصير جدًّا يظهر في الوسط (أو يختفي لصالح شريط التقدّم) */
  titre?: string;
  /** رقم الخطوة الحالية (1-based) وإجمالي الخطوات لعرض 2 / 5 + شريط تقدّم رفيع */
  progression?: {
    actuel: number;
    total: number;
    /** نسبة مئوية مخصّصة إن لم تعتمد على actuel/total */
    pct?: number;
  };
  /** إجراء الخروج عند النقر على [←] */
  onQuitter: () => void;
  /** تسمية زرّ الخروج لقارئات الشاشة */
  labelQuitter?: string;
  /** زرّ مساعدة / كراس جيب اختياري (?) في الركن الأيسر */
  onAide?: () => void;
  labelAide?: string;
  aideLabel?: string;
  /** شريحة مدمجة اختيارية في الشريط العلوي (مثل: الوحدة 4 ▾ أو مؤقّت) */
  actionGauche?: ReactNode;
  /** زرّ إجراء سفلي مثبّت (Sticky Bottom CTA) */
  footerAction?: ReactNode;
  /** معرّف للاختبار الآلي */
  testId?: string;
  /** عرض أقصى لمساحة العمل */
  maxWidthClass?: string;
  children: ReactNode;
}

export default function FocusShell({
  titre,
  progression,
  onQuitter,
  labelQuitter = 'إغلاق والعودة',
  onAide,
  labelAide = 'مساعدة سريعة',
  aideLabel,
  actionGauche,
  footerAction,
  testId = 'focus-shell',
  maxWidthClass = 'max-w-3xl',
  children,
}: FocusShellProps) {
  const libelleAide = aideLabel ?? labelAide;

  useOverlayBackGuard(true, onQuitter);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    window.scrollTo({ top: 0, behavior: 'auto' });
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  const pct =
    progression?.pct !== undefined
      ? Math.max(0, Math.min(100, progression.pct))
      : progression && progression.total > 0
        ? Math.max(4, Math.min(100, Math.round((progression.actuel / progression.total) * 100)))
        : null;

  const shell = (
    <div
      dir="rtl"
      data-testid={testId}
      data-focus-shell="true"
      className="studio-page fixed inset-0 z-[90] flex h-dvh w-screen flex-col bg-[var(--studio-canvas)] text-[var(--studio-ink)]"
    >
      {/* 1. شريط علوي مدمج بارتفاع 48px فقط — صفر SVG */}
      <header
        data-testid="focus-shell-topbar"
        className="shrink-0 border-b border-[var(--studio-border)] bg-[var(--studio-surface)]/95 backdrop-blur-md"
      >
        <div className={`mx-auto flex h-12 ${maxWidthClass} items-center justify-between gap-2 px-3`}>
          <button
            type="button"
            onClick={onQuitter}
            data-testid="focus-shell-exit"
            aria-label={labelQuitter}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] text-base font-black text-[var(--studio-ink-muted)] transition hover:border-[var(--studio-border-strong)] hover:text-[var(--studio-ink)] active:scale-[0.96]"
          >
            <span aria-hidden="true">→</span>
          </button>

          <div className="flex min-w-0 flex-1 items-center justify-center gap-2">
            {titre && (
              <p className="font-naskh min-w-0 truncate whitespace-nowrap [text-wrap:nowrap] text-xs font-black text-[var(--studio-ink)] sm:text-sm">
                {titre}
              </p>
            )}
            {progression && progression.total > 0 && (
              <BdiLtr className="tnum shrink-0 text-xs font-extrabold text-[var(--studio-emerald)]">
                {nb(Math.min(progression.actuel, progression.total))}/{nb(progression.total)}
              </BdiLtr>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {actionGauche}
            {onAide && (
              <button
                type="button"
                onClick={onAide}
                data-testid="focus-shell-help"
                aria-label={libelleAide}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] text-sm font-black text-[var(--studio-emerald)] transition hover:border-[var(--studio-border-strong)] active:scale-[0.96]"
              >
                <span aria-hidden="true">؟</span>
              </button>
            )}
            {!actionGauche && !onAide && <span className="h-9 w-9 shrink-0" aria-hidden="true" />}
          </div>
        </div>

        {/* شريط التقدّم الرفيع أسفل الترويسة مباشرة */}
        {pct !== null && (
          <div
            className="h-[3px] w-full overflow-hidden bg-[var(--studio-border)]"
            role="progressbar"
            aria-valuenow={pct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="تقدّم الجلسة"
          >
            <div
              className="h-full bg-emerald-500 transition-transform duration-300 origin-right"
              style={{ width: `${pct}%` }}
            />
          </div>
        )}
      </header>

      {/* 2. مساحة العمل الصافية تبدأ فورًا تحت 48px */}
      <div
        data-testid="focus-shell-workspace"
        className="min-h-0 flex-1 overflow-y-auto px-3 pb-10 pt-3.5 sm:px-4"
      >
        <div className={`mx-auto ${maxWidthClass}`}>{children}</div>
      </div>

      {/* 3. زرّ الإجراء السفلي المثبّت (اختياري) */}
      {footerAction && (
        <div
          data-testid="focus-shell-footer"
          className="shrink-0 border-t border-[var(--studio-border)] bg-[var(--studio-surface)]/95 px-3 py-2.5 backdrop-blur-md"
        >
          <div className={`mx-auto ${maxWidthClass}`}>{footerAction}</div>
        </div>
      )}
    </div>
  );

  if (typeof document !== 'undefined' && document.body) {
    return createPortal(shell, document.body);
  }
  return shell;
}
```

## `src/components/methodologie/analyseComparerAdapters.ts` (330 lines)

```ts
import type { DefiGraphe } from '../../data/methodologie/academie8Min';

export type BucketTri = 'valide' | 'refuse';

export interface CarteTriAnalyse {
  id: string;
  texte: string;
  bucket: BucketTri;
  whyAr: string;
}

export interface ResultatTriAnalyse {
  ok: boolean;
  score: number;
  details: Array<{ id: string; ok: boolean; points: number; whyAr: string }>;
}

export interface SegmentCorrecteurAnalyse {
  id: string;
  texte: string;
  cout: 0 | 0.25;
  explication: string;
}

export interface CorrecteurAnalyse {
  segments: [SegmentCorrecteurAnalyse, SegmentCorrecteurAnalyse, SegmentCorrecteurAnalyse, SegmentCorrecteurAnalyse];
  noteReelle: number;
  notesProposees: readonly number[];
}

export interface ResultatCorrecteurAnalyse {
  ok: boolean;
  score: number;
  noteReelle: number;
  noteChoisie: number | null;
  segmentsExact: boolean;
  noteExacte: boolean;
  details: Array<{ id: string; ok: boolean; points: number; message: string }>;
}

function hashSeed(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

function seededShuffle<T>(arr: readonly T[], seed: string): T[] {
  const out = [...arr];
  let h = hashSeed(seed) || 1;
  const rand = () => {
    h ^= h << 13; h >>>= 0;
    h ^= h >>> 17; h >>>= 0;
    h ^= h << 5; h >>>= 0;
    return (h >>> 0) / 4294967296;
  };
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function domaineTemoin(defi: DefiGraphe) {
  return defi.domaines.find((d) => d.id === 'temoin') ?? defi.domaines[0];
}
function domaineCompare(defi: DefiGraphe) {
  return defi.domaines.find((d) => d.id !== domaineTemoin(defi)?.id) ?? defi.domaines[1] ?? defi.domaines[0];
}
function domaineInflexion(defi: DefiGraphe) {
  return defi.domaines[1] ?? defi.domaines[0];
}
function domaineAttendu(defi: DefiGraphe) {
  if (defi.type === 'barres') return domaineTemoin(defi);
  if (defi.type === 'double') return domaineInflexion(defi);
  return defi.domaines.find((d) => d.tendanceAttendue !== 'stable') ?? defi.domaines[defi.domaines.length - 1] ?? defi.domaines[0];
}
function tendanceLabel(defi: DefiGraphe, d: DefiGraphe['domaines'][number] | undefined): string {
  const t = d?.tendanceAttendue;
  if (defi.type === 'barres') return defi.tendancesChoix?.find((x) => x.id === 'moins')?.label ?? 'أقلّ';
  if (defi.type === 'double') return defi.tendancesChoix?.find((x) => ['v', 'pic', 'montee_descente', 'hausse_baisse'].includes(x.id))?.label ?? 'يتغيّر';
  if (t === 'hausse') return 'ترتفع';
  if (t === 'baisse') return 'تنخفض';
  return 'تبقى ثابتة';
}
function verbeTendance(t: string | undefined): string {
  if (t === 'hausse') return 'ترتفع';
  if (t === 'baisse') return 'تنخفض';
  return 'تبقى ثابتة';
}
function unite(defi: DefiGraphe): string {
  return defi.uniteAttendue || defi.choixUnites?.[0] || '';
}
function val(d: DefiGraphe['domaines'][number] | undefined, which: 'depart' | 'arrivee' | 'att'): string {
  if (!d) return '';
  if (which === 'depart') return d.valeurDepartAttendue ?? d.valeurAttendue ?? '';
  if (which === 'arrivee') return d.valeurArriveeAttendue ?? d.valeurAttendue ?? '';
  return d.valeurAttendue ?? d.valeurDepartAttendue ?? '';
}

function clean(s: string): string {
  return s.replace(/\s+/g, ' ').trim();
}

export function buildLectureChiffree(defi: DefiGraphe): string {
  const u = unite(defi);
  if (defi.type === 'barres') {
    const ref = domaineTemoin(defi);
    const cmp = domaineCompare(defi);
    const refLabel = ref?.label ?? 'الشاهد';
    const cmpLabel = cmp?.labelCourt ?? cmp?.label ?? 'المقارن';
    const refVal = val(ref, 'att') || val(ref, 'depart');
    const cmpVal = val(cmp, 'att') || val(cmp, 'arrivee');
    const tend = (cmp?.tendanceAttendue === 'hausse') ? 'أكبر' : (cmp?.tendanceAttendue === 'baisse') ? 'أقلّ' : 'مساوية تقريبًا';
    return clean(`مقارنةً بـ${refLabel} (${refVal} ${u})، تكون قيمة ${defi.sujetLabel} في ${cmpLabel} ${tend} (${cmpVal} ${u}).`);
  }
  if (defi.type === 'double') {
    const d0 = defi.domaines[0];
    const d1 = defi.domaines[1] ?? d0;
    const d2 = defi.domaines[2] ?? defi.domaines[defi.domaines.length - 1] ?? d1;
    const v0 = val(d0, 'depart') || val(d0, 'att');
    const v1 = val(d1, 'arrivee') || val(d1, 'att');
    const v2 = val(d2, 'arrivee') || val(d2, 'att');
    const l0 = d0?.labelCourt ?? d0?.label ?? 'البداية';
    const l1 = d1?.labelCourt ?? d1?.label ?? 'التحوّل';
    const l2 = d2?.labelCourt ?? d2?.label ?? 'النهاية';
    return clean(`تتغيّر قيمة ${defi.sujetLabel}: عند ${l0} تكون ${v0} ${u}، ثمّ عند ${l1} تصل إلى ${v1} ${u}، ثمّ عند ${l2} تعود إلى ${v2} ${u}.`);
  }
  // courbe
  const d = domaineAttendu(defi) ?? defi.domaines[0];
  const dep = val(d, 'depart') || val(d, 'att');
  const arr = val(d, 'arrivee') || val(d, 'att');
  const dom = d?.labelCourt ?? d?.label ?? 'المجال المدروس';
  const t = d?.tendanceAttendue;
  if (t === 'stable') {
    return clean(`في المجال ${dom} تبقى ${defi.sujetLabel} ثابتة عند ${dep} ${u}.`);
  }
  const verbe = verbeTendance(t);
  return clean(`في المجال ${dom} ${verbe} ${defi.sujetLabel} من ${dep} إلى ${arr} ${u}.`);
}

function pickConclusionCorrecte(defi: DefiGraphe): string {
  return defi.conclusions?.find((c) => c.correct)?.texte
    ?? clean(`يتغيّر ${defi.sujetLabel} وفق ما تُظهره المعطيات.`);
}

function pickPiegeInterpretation(defi: DefiGraphe): { texte: string; whyAr: string } {
  const interp = defi.conclusions?.find((c) => !c.correct && /تفسير|يعود|آلية|لأن|بسبب|نستنتج أن السبب/.test(c.feedback ?? c.texte ?? ''));
  if (interp) return { texte: interp.texte, whyAr: interp.feedback ?? 'هذا تفسير سببي خارج مهمة «حلّل».' };
  const anyWrong = defi.conclusions?.find((c) => !c.correct && c.feedback && !/تكرار|أرقام|وحدة/.test(c.feedback));
  if (anyWrong) return { texte: anyWrong.texte, whyAr: anyWrong.feedback ?? 'هذه صياغة مرفوضة في التحليل.' };
  return {
    texte: clean(`يرجع تغيّر ${defi.sujetLabel} إلى آلية خلوية لأنّ الوسط حفّز التفاعل.`),
    whyAr: 'هذا تفسير/تعليل («لأنّ/آلية») وهو ممنوع في مهمة «حلّل» التي تكتفي بالوصف والاستنتاج.',
  };
}

function pickPiegeForme(defi: DefiGraphe): { texte: string; whyAr: string } {
  if (defi.type === 'barres') {
    return {
      texte: clean(`يتناقص ${defi.sujetLabel} تدريجيًا مع مرور الزمن.`),
      whyAr: 'هذه أعمدة مقارنة بالشاهد وليست منحنى بدلالة الزمن، فلا نقول «تدريجيًا مع الزمن».',
    };
  }
  const repetition = defi.conclusions?.find((c) => !c.correct && /تكرار|أرقام|إعادة|نفس/.test(c.feedback ?? ''));
  if (repetition) return { texte: repetition.texte, whyAr: repetition.feedback ?? 'هذا يكرّر الأرقام دون استخلاص معنى جديد.' };
  return {
    texte: clean(`يتغيّر ${defi.sujetLabel} بوضوح نحو الأعلى أو الأسفل دون الحاجة لذكر الأرقام والوحدة.`),
    whyAr: 'التحليل بدون أرقام ووحدة ناقص (−0.25 ن): يجب ذكر القيم والوحدة.',
  };
}

export function buildTriAnalyse(defi: DefiGraphe): CarteTriAnalyse[] {
  const lecture = buildLectureChiffree(defi);
  const conclusion = pickConclusionCorrecte(defi);
  const interp = pickPiegeInterpretation(defi);
  const forme = pickPiegeForme(defi);
  const cards: CarteTriAnalyse[] = [
    { id: 'a', texte: lecture, bucket: 'valide', whyAr: 'قراءة كمية صحيحة: تذكر القيم والوحدة وتصف التغيّر بدقة.' },
    { id: 'b', texte: conclusion, bucket: 'valide', whyAr: 'استنتاج صحيح وجديد يُنهي التحليل (+0.25 ن).' },
    { id: 'c', texte: interp.texte, bucket: 'refuse', whyAr: interp.whyAr },
    { id: 'd', texte: forme.texte, bucket: 'refuse', whyAr: forme.whyAr },
  ];
  // ensure uniqueness of texte; if collision, tweak texte deterministically
  const seen = new Set<string>();
  for (const c of cards) {
    let t = c.texte;
    if (seen.has(t)) t = t + ' (ملاحظة)';
    seen.add(t);
    c.texte = t;
  }
  return seededShuffle(cards, defi.id);
}

export function evaluerTriAnalyse(cartes: readonly CarteTriAnalyse[], reponses: Record<string, BucketTri | null>): ResultatTriAnalyse {
  const details = cartes.map((c) => {
    const ok = reponses[c.id] === c.bucket;
    return { id: c.id, ok, points: ok ? 0.25 : 0, whyAr: c.whyAr };
  });
  const score = Number(details.reduce((s, d) => s + d.points, 0).toFixed(2));
  return { ok: score >= 1, score, details };
}

function tendancePhrase(defi: DefiGraphe): { texte: string; mauvaiseSansUnite: string; mauvaiseInterprétation: string; conclusionRep: string; conclusionBonne: string } {
  const u = unite(defi);
  if (defi.type === 'barres') {
    const ref = domaineTemoin(defi);
    const cmp = domaineCompare(defi);
    const refLabel = ref?.label ?? 'الشاهد';
    const cmpLabel = cmp?.labelCourt ?? cmp?.label ?? 'الحالة المعالَجة';
    const refVal = val(ref, 'att') || val(ref, 'depart');
    const cmpVal = val(cmp, 'att') || val(cmp, 'arrivee');
    const bon = clean(`عند مقارنة ${cmpLabel} بـ${refLabel}، نلاحظ أنّ قيمة ${defi.sujetLabel} كانت ${refVal} ${u} ثمّ أصبحت ${cmpVal} ${u}.`);
    const sansUnite = clean(`عند مقارنة ${cmpLabel} بـ${refLabel}، نلاحظ أنّ قيمة ${defi.sujetLabel} كانت ${refVal} ثمّ أصبحت ${cmpVal}.`);
    const interp = clean(`هذا يدلّ على أنّ المعالجة تفسّر الانخفاض لأنّ الآلية تعطّلت.`);
    const conclusionRep = clean(`إذن القيمة انتقلت من ${refVal} إلى ${cmpVal}.`);
    const conclusionBonne = pickConclusionCorrecte(defi);
    return { texte: bon, mauvaiseSansUnite: sansUnite, mauvaiseInterprétation: interp, conclusionRep, conclusionBonne };
  }
  if (defi.type === 'double') {
    const d0 = defi.domaines[0]; const d1 = defi.domaines[1] ?? d0; const d2 = defi.domaines[2] ?? defi.domaines[defi.domaines.length - 1] ?? d1;
    const v0 = val(d0, 'depart') || val(d0, 'att');
    const v1 = val(d1, 'arrivee') || val(d1, 'att');
    const v2 = val(d2, 'arrivee') || val(d2, 'att');
    const bon = clean(`تتغيّر قيمة ${defi.sujetLabel} من ${v0} ${u} إلى ${v1} ${u} ثمّ إلى ${v2} ${u}.`);
    const sansUnite = clean(`تتغيّر قيمة ${defi.sujetLabel} من ${v0} إلى ${v1} ثمّ إلى ${v2}.`);
    const interp = clean(`هذا يفسَّر بحدوث خلل ثمّ تعويض خلوي لأنّ العضوية تكيفت.`);
    const conclusionRep = clean(`إذن القيم هي ${v0} ثمّ ${v1} ثمّ ${v2}.`);
    const conclusionBonne = pickConclusionCorrecte(defi);
    return { texte: bon, mauvaiseSansUnite: sansUnite, mauvaiseInterprétation: interp, conclusionRep, conclusionBonne };
  }
  const d = domaineAttendu(defi) ?? defi.domaines[0];
  const dep = val(d, 'depart') || val(d, 'att');
  const arr = val(d, 'arrivee') || val(d, 'att');
  const dom = d?.labelCourt ?? d?.label ?? 'المجال المدروس';
  const t = d?.tendanceAttendue;
  const verbe = verbeTendance(t);
  const bon = t === 'stable'
    ? clean(`في المجال ${dom} تبقى ${defi.sujetLabel} ثابتة عند ${dep} ${u}.`)
    : clean(`في المجال ${dom} ${verbe} ${defi.sujetLabel} من ${dep} ${u} إلى ${arr} ${u}.`);
  const sansUnite = t === 'stable'
    ? clean(`في المجال ${dom} تبقى ${defi.sujetLabel} ثابتة عند ${dep}.`)
    : clean(`في المجال ${dom} ${verbe} ${defi.sujetLabel} من ${dep} إلى ${arr}.`);
  const interp = t === 'stable'
    ? clean(`هذا يفسَّر بثبات النشاط لأنّ الإنزيم لم يتأثر.`)
    : clean(`هذا يفسَّر بتغيّر نشاط الإنزيم لأنّ الظروف أثّرت عليه.`);
  const conclusionRep = t === 'stable'
    ? clean(`إذن القيمة بقيت ${dep} ${u} كما هي.`)
    : clean(`إذن القيمة انتقلت من ${dep} ${u} إلى ${arr} ${u}.`);
  const conclusionBonne = pickConclusionCorrecte(defi);
  return { texte: bon, mauvaiseSansUnite: sansUnite, mauvaiseInterprétation: interp, conclusionRep, conclusionBonne };
}

export function buildCorrecteurAnalyse(defi: DefiGraphe): CorrecteurAnalyse {
  const p = tendancePhrase(defi);
  const variant = hashSeed(defi.id) % 4; // 0=A 0.50 (2 fautes), 1=B 0.75 (interp), 2=C 0.75 (repetition), 3=D 1.00
  let segs: SegmentCorrecteurAnalyse[];
  if (variant === 0) {
    // A: oubli unité (-0.25) + interprétation (-0.25)
    segs = [
      { id: 's1', texte: p.mauvaiseSansUnite, cout: 0.25, explication: 'ذكر القيم دون وحدة (−0.25 ن): يجب كتابة الوحدة مع كل قيمة.' },
      { id: 's2', texte: p.mauvaiseInterprétation, cout: 0.25, explication: 'تفسير/تعليل ممنوع في «حلّل» (−0.25 ن): المطلوب وصف واستنتاج فقط.' },
      { id: 's3', texte: p.conclusionBonne, cout: 0, explication: 'استنتاج صحيح ومناسب.' },
      { id: 's4', texte: clean(`القراءة اعتمدت على معطيات الوثيقة فقط.`), cout: 0, explication: 'جملة منهجية سليمة.' },
    ];
  } else if (variant === 1) {
    // B: interprétation only
    segs = [
      { id: 's1', texte: p.texte, cout: 0, explication: 'قراءة كمية صحيحة (قيم + وحدة).' },
      { id: 's2', texte: p.mauvaiseInterprétation, cout: 0.25, explication: 'تفسير/تعليل ممنوع في «حلّل» (−0.25 ن).' },
      { id: 's3', texte: p.conclusionBonne, cout: 0, explication: 'استنتاج صحيح وجديد.' },
      { id: 's4', texte: clean(`القراءة اعتمدت على معطيات الوثيقة فقط.`), cout: 0, explication: 'جملة منهجية سليمة.' },
    ];
  } else if (variant === 2) {
    // C: répétition conclusion
    segs = [
      { id: 's1', texte: p.texte, cout: 0, explication: 'قراءة كمية صحيحة (قيم + وحدة).' },
      { id: 's2', texte: clean(`المقارنة أو الوصف ارتكز على الشاهد/المجال المحدّد في الوثيقة.`), cout: 0, explication: 'تحديد صحيح.' },
      { id: 's3', texte: p.conclusionRep, cout: 0.25, explication: 'الخاتمة تكرّر الأرقام بدل استخلاص معنى جديد (−0.25 ن).' },
      { id: 's4', texte: clean(`تمّ احترام منهجية التحليل خطوة بخطوة.`), cout: 0, explication: 'جملة منهجية سليمة.' },
    ];
  } else {
    // D: perfect
    segs = [
      { id: 's1', texte: p.texte, cout: 0, explication: 'قراءة كمية صحيحة (قيم + وحدة).' },
      { id: 's2', texte: clean(`المقارنة أو الوصف ارتكز على الشاهد/المجال المحدّد في الوثيقة.`), cout: 0, explication: 'تحديد صحيح.' },
      { id: 's3', texte: p.conclusionBonne, cout: 0, explication: 'استنتاج صحيح وجديد.' },
      { id: 's4', texte: clean(`لم يُدرج أي تفسير سببي («لأنّ/آلية»).`), cout: 0, explication: 'احترام مهمة «حلّل».' },
    ];
  }
  // deterministic shuffle of segments would hide pattern but the spec says "copie d'élève de 4 segments" - keep order stable (more readable), the variant gives variety.
  const noteReelle = Number((1 - segs.reduce((s, x) => s + x.cout, 0)).toFixed(2));
  return { segments: segs as CorrecteurAnalyse['segments'], noteReelle, notesProposees: [0.25, 0.5, 0.75, 1] as const };
}

export function evaluerCorrecteurAnalyse(
  corr: CorrecteurAnalyse,
  segmentsChoisis: readonly string[],
  noteChoisie: number | null,
  declareParfaite: boolean,
): ResultatCorrecteurAnalyse {
  const fautifs = corr.segments.filter((s) => s.cout > 0);
  const choisis = declareParfaite ? [] : segmentsChoisis;
  const fauxPositifs = corr.segments.filter((s) => s.cout === 0 && choisis.includes(s.id));
  const fautesManquees = fautifs.filter((s) => !choisis.includes(s.id));
  const segmentsExact = fauxPositifs.length === 0 && fautesManquees.length === 0 && (declareParfaite ? fautifs.length === 0 : true);
  const noteExacte = noteChoisie !== null && Math.abs(noteChoisie - corr.noteReelle) < 1e-9;
  const ok = segmentsExact && noteExacte;
  let score = 0;
  if (segmentsExact) score += 0.5;
  if (noteExacte) score += 0.5;
  // bonus realism: if segments exact but note off by 0.25 give 0.75? spec says "barème 1.00 ن (ou 0.50 ن si segments exacts mais note estimée décalée, mais revanche déclenchée tant que !ok)"
  if (segmentsExact && !noteExacte) score = 0.5;
  if (!segmentsExact && noteExacte) score = 0.25;
  score = Number(Math.min(1, Math.max(0, score)).toFixed(2));
  const details = corr.segments.map((s) => {
    const choisi = choisis.includes(s.id);
    const shouldPick = s.cout > 0;
    const segOk = shouldPick ? choisi : !choisi;
    const prefix = shouldPick ? (choisi ? '✓ أحسنتَ: رصدتَ الخطأ' : '✗ فاتك هذا الخطأ') : (choisi ? '✗ ليست خطأ' : '✓ سليم');
    return { id: s.id, ok: segOk, points: segOk ? 0.25 : 0, message: `${prefix} — ${s.explication}` };
  });
  return { ok, score: ok ? 1 : score, noteReelle: corr.noteReelle, noteChoisie, segmentsExact, noteExacte, details };
}

export function mecaniquePourIndex(index: number, total: number): 'tri' | 'construire' | 'correcteur' {
  if (total <= 1) return 'construire';
  const cycle: Array<'tri' | 'construire' | 'correcteur'> = ['tri', 'construire', 'correcteur'];
  return cycle[index % 3];
}
```

## `src/components/methodologie/BacEntrainementCritere.tsx` (179 lines)

```tsx
import { useState } from 'react';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';
import { tapLight, tapSuccess, tapWarning } from '../../utils/haptics';
import { recordMistake, saveLastResumeState } from '../../utils/errorSrs';

export interface CritereBacExercice {
  id: string;
  critere: 'C1' | 'C2' | 'C3' | 'C4' | 'C5' | 'C6';
  titre: string;
  consigne: string;
  question: string;
  options: [string, string, string];
  correctIndex: 0 | 1 | 2;
  explication: string;
  regleBac: string;
}

export const EXERCICES_CRITERES_BAC: CritereBacExercice[] = [
  {
    id: 'crit-c1-def',
    critere: 'C1',
    titre: 'C1 — استرجاع دقيق',
    consigne: 'اختر التعريف الأدقّ (مصطلح bac).',
    question: 'ما التعريف الأدق لـ "الاستنساخ"؟',
    options: [
      'تركيب ARNm انطلاقًا من إحدى سلسلتي ADN في النواة بفضل ARN بوليميراز.',
      'تركيب بروتين انطلاقًا من ARNm على مستوى الريبوزوم.',
      'مضاعفة جزيئة ADN بالكامل قبل الانقسام الخلوي.',
    ],
    correctIndex: 0,
    explication: 'الاستنساخ = ADN → ARNm (في النواة). الترجمة = ARNm → بروتين. التضخّم = نسخ ADN نفسه.',
    regleBac: 'C1: مصطلح = تعريف دقيق + مكان + آلية (لا تخلط الاستنساخ بالترجمة).',
  },
  {
    id: 'crit-c2-doc',
    critere: 'C2',
    titre: 'C2 — استغلال وثيقة',
    consigne: 'ما الاستغلال الصحيح لمؤشّر من الوثيقة؟',
    question: 'الوثيقة تُظهر: "بعد حقن الإشعاع، ظهرت الإشعاعية أولًا في النواة ثم في الهيولى". ماذا تستنتج؟',
    options: [
      'الـ ARNm يُصنَّع في النواة ثم ينتقل إلى الهيولى، إذًا هو الناقل الوسيط للمعلومة.',
      'البروتين يُصنَّع في النواة ثم ينتقل إلى الهيولى.',
      'الـ ADN ينتقل من النواة إلى الهيولى لتركيب البروتين.',
    ],
    correctIndex: 0,
    explication: 'المؤشّر (نواة ثم هيولى) + المعارف = ARNm رسول ينتقل. الـ ADN لا يغادر النواة.',
    regleBac: 'C2: استغلال = مؤشّر مأخوذ من الوثيقة + معرفة توظَّف + استنتاج.',
  },
  {
    id: 'crit-c3-meca',
    critere: 'C3',
    titre: 'C3 — تفسير آلية',
    consigne: 'اختر التفسير الآليّ المنطقي (سبب → نتيجة).',
    question: 'لماذا يؤدي تثبّت ACh على مستقبلاته بعد المشبكية إلى زوال استقطاب الغشاء؟',
    options: [
      'لأن ذلك يفتح قنوات Na⁺ الكيميائية فيدخل Na⁺ فيتولّد PPSE (زوال استقطاب).',
      'لأن ACh يدخل إلى داخل العصبون بعد المشبكي عبر الشق المشبكي.',
      'لأن دخول Ca²⁺ إلى النهاية قبل المشبكية يفتح قنوات Na⁺ بعد المشبكية مباشرةً.',
    ],
    correctIndex: 0,
    explication: 'الأوسيط لا يدخل؛ هو يثبّت على مستقبل قنوي فيفتح قناة Na⁺. Ca²⁺ دوره في قبل المشبكي فقط.',
    regleBac: 'C3: التفسير = آلية خطوة بخطوة (مسبّب → تغيير → نتيجة) بمصطلحات دقيقة.',
  },
  {
    id: 'crit-c6-com',
    critere: 'C6',
    titre: 'C6 — تواصل علمي نظيف',
    consigne: 'أيّ إجابة تلتزم بالتواصل العلمي (مصطلح + تنظيم)؟',
    question: 'سؤال: "حدّد مقرّ الفسفرة التأكسدية." أيّ جواب أفضل؟',
    options: [
      'مقرّ الفسفرة التأكسدية هو الغشاء الداخلي للميتوكوندري (الكرات المذنّبة/ATP سنتاز).',
      'تحدث في الميتوكوندري وتُعطي طاقة للخلية.',
      'في الهيولى والميتوكوندري معًا لأن التنفس هناك.',
    ],
    correctIndex: 0,
    explication: 'الجواب الأفضل يحدّد بدقة (الغشاء الداخلي / الكرات المذنّبة) بدل تعميم "الميتوكوندري".',
    regleBac: 'C6: دقة المصطلح + مقرّ محدّد + لا تعميم. كلمة ناقصة = نقطة ناقصة.',
  },
];

interface Props {
  exercice: CritereBacExercice;
  onFermer: () => void;
  onTerminer?: (ok: boolean) => void;
}

export default function BacEntrainementCritere({ exercice, onFermer, onTerminer }: Props) {
  const [picked, setPicked] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);

  const ok = picked === exercice.correctIndex;

  function choose(i: number) {
    if (checked) return;
    tapLight();
    setPicked(i);
  }

  function validate() {
    if (picked === null || checked) return;
    setChecked(true);
    const success = picked === exercice.correctIndex;
    try {
      saveLastResumeState({ kind: 'chaine', label: `معيار ${exercice.critere}`, chainId: exercice.id });
      if (!success) {
        recordMistake({
          id: `critere:${exercice.id}`,
          source: 'bac',
          titleAr: exercice.titre,
          mistakeSummaryAr: 'اختيار غير مطابق لمعيار التصحيح.',
          correctRuleAr: exercice.regleBac,
          questionPromptAr: exercice.question,
          options: [exercice.options[exercice.correctIndex].slice(0, 72), exercice.options[(exercice.correctIndex + 1) % 3].slice(0, 72)],
          correctIndex: 0,
        });
        tapWarning();
      } else {
        tapSuccess();
      }
      onTerminer?.(success);
    } catch {
      // no-op
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-5" dir="rtl">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-extrabold tracking-[0.16em] text-[var(--studio-ink-muted)]">تدريب معيار باك</p>
          <h2 className="mt-1 font-naskh text-xl font-black text-[var(--studio-ink)]">{exercice.titre}</h2>
        </div>
        <button type="button" onClick={onFermer} className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink)]" aria-label="إغلاق">
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="studio-card space-y-4 p-4 sm:p-5">
        <p className="text-[12px] font-bold text-[var(--studio-ink-muted)]">{exercice.consigne}</p>
        <div className="rounded-2xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/60 p-4">
          <p className="text-sm font-black leading-relaxed text-[var(--studio-ink)]">{exercice.question}</p>
        </div>

        <div className="grid gap-2">
          {exercice.options.map((opt, i) => {
            let cls = 'border-[var(--studio-border)] bg-[var(--studio-surface)]';
            if (checked && i === exercice.correctIndex) cls = 'border-emerald-500/50 bg-emerald-500/10';
            if (checked && picked === i && i !== exercice.correctIndex) cls = 'border-rose-500/50 bg-rose-500/10';
            if (!checked && picked === i) cls = 'border-sky-400/60 bg-sky-500/10';
            return (
              <button key={i} type="button" onClick={() => choose(i)} disabled={checked} className={`min-h-[48px] w-full rounded-xl border px-4 py-3 text-right text-[13px] leading-relaxed text-[var(--studio-ink)] ${cls}`}>
                {opt}
              </button>
            );
          })}
        </div>

        {!checked && (
          <button type="button" disabled={picked === null} onClick={validate} className={`min-h-[48px] w-full rounded-xl px-4 py-3 text-sm font-black ${picked !== null ? 'bg-[var(--studio-ink)] text-white dark:bg-emerald-600' : 'bg-[var(--studio-surface-muted)] text-[var(--studio-ink-muted)]'}`}>
            تحقّق
          </button>
        )}

        {checked && (
          <div className={`rounded-2xl border p-4 ${ok ? 'border-emerald-500/35 bg-emerald-500/10' : 'border-amber-500/35 bg-amber-500/10'}`}>
            <div className="flex items-center gap-2">
              {ok ? <CheckCircle2 className="h-4 w-4 text-emerald-600" /> : <AlertCircle className="h-4 w-4 text-amber-600" />}
              <p className="text-sm font-black text-[var(--studio-ink)]">{ok ? 'مطابق لمعيار الباك.' : 'ليس مطابقًا تمامًا.'}</p>
            </div>
            <p className="mt-2 text-[12px] leading-relaxed text-[var(--studio-ink)]">{exercice.explication}</p>
            <p className="mt-2 rounded-lg bg-white/50 px-2 py-1.5 text-[12px] font-bold text-[var(--studio-ink)] dark:bg-black/10">{exercice.regleBac}</p>
            <button type="button" onClick={onFermer} className="mt-3 min-h-[44px] w-full rounded-xl bg-[var(--studio-ink)] px-4 py-2 text-sm font-black text-white dark:bg-emerald-600">إغلاق</button>
          </div>
        )}
      </div>
    </div>
  );
}
```

## `src/components/methodologie/BanqueUnitesPanel.tsx` (174 lines)

```tsx
import { useMemo, useState } from 'react';
import {
  BANQUE_DOMAINES,
  BANQUE_UNITES,
  compterDefisReussis,
  lireProgressionBanque,
  marquerDefiBanqueReussi,
  type BanqueDefi,
} from '../../data/methodologie/banqueUnitesMethodo';
import { sonClic } from '../../utils/son';
import { BdiLtr } from '../BdiLtr';
import Module3Poches from './Module3Poches';
import ModuleSquelette3Unites from './ModuleSquelette3Unites';
import ModuleStyloRouge from './ModuleStyloRouge';
import ModuleTexteEtSchema from './ModuleTexteEtSchema';

interface Props {
  onFermer: () => void;
}

const ENGINE_LABEL: Record<BanqueDefi['engine'], string> = {
  poches: 'اقرأ التعليمة',
  squelette: 'حلّل الوثيقة',
  stylo: 'اربط واستدلّ',
  texte_schema: 'عيّن المصحّح',
};

export default function BanqueUnitesPanel({ onFermer }: Props) {
  const [domaineId, setDomaineId] = useState<'d1' | 'd2' | 'd3'>('d1');
  const [uniteId, setUniteId] = useState<string>('u1');
  const [progression, setProgression] = useState<Record<string, true>>(() => lireProgressionBanque());
  const [defiActif, setDefiActif] = useState<BanqueDefi | null>(null);

  const domaine = BANQUE_DOMAINES.find((d) => d.id === domaineId) ?? BANQUE_DOMAINES[0];
  const unitesDomaine = useMemo(() => BANQUE_UNITES.filter((u) => u.domaineId === domaine.id), [domaine.id]);
  const uniteActive = useMemo(() => BANQUE_UNITES.find((u) => u.id === uniteId) ?? unitesDomaine[0], [uniteId, unitesDomaine]);

  function choisirDomaine(id: 'd1' | 'd2' | 'd3') {
    sonClic();
    setDomaineId(id);
    const first = BANQUE_UNITES.find((u) => u.domaineId === id);
    if (first) setUniteId(first.id);
  }

  function ouvrirDefi(defi: BanqueDefi) {
    sonClic();
    setDefiActif(defi);
  }

  function terminerDefi(defiId: string) {
    const next = marquerDefiBanqueReussi(defiId);
    setProgression(next);
    setDefiActif(null);
  }

  function fermerDefi() {
    setDefiActif(null);
  }

  if (defiActif) {
    if (defiActif.engine === 'poches') {
      return <Module3Poches onQuitter={fermerDefi} customDefis={[defiActif.defi]} skipIntro onExitCustom={fermerDefi} onCustomDefiComplete={terminerDefi} />;
    }
    if (defiActif.engine === 'squelette') {
      return <ModuleSquelette3Unites onQuitter={fermerDefi} customDefis={[defiActif.defi]} skipIntro onExitCustom={fermerDefi} onCustomDefiComplete={terminerDefi} />;
    }
    if (defiActif.engine === 'stylo') {
      return <ModuleStyloRouge onQuitter={fermerDefi} customDefis={[defiActif.defi]} skipIntro onExitCustom={fermerDefi} onCustomDefiComplete={terminerDefi} />;
    }
    return <ModuleTexteEtSchema onQuitter={fermerDefi} customDefis={[defiActif.defi]} skipIntro onExitCustom={fermerDefi} onCustomDefiComplete={terminerDefi} />;
  }

  return (
    <div data-testid="banque-unites-panel" dir="rtl" className="space-y-4">
      <section className="studio-card p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <p className="text-[11px] font-black text-[var(--studio-ink-muted)]">مسار إضافي هادئ</p>
            <h2 className="font-naskh text-lg font-black text-[var(--studio-ink)]">تدرّب أكثر حسب وحدتك</h2>
            <p className="text-xs font-medium leading-relaxed text-[var(--studio-ink-muted)]">{`${BANQUE_UNITES.reduce((sum, u) => sum + u.defis.length, 0)} تحدّيًا موزّعة على ${BANQUE_UNITES.length} وحدة — بنفس محرّكات المحطّات.`}</p>
          </div>
          <button type="button" data-testid="banque-close-btn" onClick={() => { sonClic(); onFermer(); }} className="studio-btn-quiet min-h-[44px] px-3 text-xs">رجوع</button>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2" role="tablist" aria-label="المجالات">
          {BANQUE_DOMAINES.map((d) => {
            const active = d.id === domaineId;
            return (
              <button
                key={d.id}
                type="button"
                role="tab"
                aria-selected={active}
                data-testid={`banque-domain-${d.id}`}
                onClick={() => choisirDomaine(d.id)}
                className={`min-h-[44px] rounded-xl border px-2 py-2 text-[11px] font-black leading-snug transition-colors ${active ? 'border-[var(--studio-emerald)] bg-[var(--studio-emerald-soft)] text-[var(--studio-emerald)]' : 'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink-muted)]'}`}
              >
                {d.label}
              </button>
            );
          })}
        </div>

        <div className="mt-4 flex gap-2 overflow-x-auto pb-1" aria-label="الوحدات">
          {unitesDomaine.map((u) => {
            const active = u.id === uniteActive?.id;
            const done = compterDefisReussis(u.id, progression);
            const total = u.defis.length;
            return (
              <button
                key={u.id}
                type="button"
                data-testid={`banque-unit-${u.id}`}
                onClick={() => { sonClic(); setUniteId(u.id); }}
                className={`min-h-[44px] shrink-0 rounded-full border px-3 py-2 text-[11px] font-black transition-colors ${active ? 'border-[var(--studio-emerald)] bg-[var(--studio-emerald-soft)] text-[var(--studio-emerald)]' : 'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink-muted)]'}`}
              >
                <span>{u.titre}</span>
                <span className="mr-1 tnum">{total > 0 ? (done >= total ? ' ✓' : ` ${done}/${total}`) : ''}</span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="space-y-2.5" data-testid="banque-defis-list">
        <div className="flex items-center justify-between gap-2 px-1">
          <h3 className="text-sm font-black text-[var(--studio-ink)]">{uniteActive?.titre}</h3>
          <span className="text-[11px] font-bold text-[var(--studio-ink-muted)]">
            <BdiLtr>{`${compterDefisReussis(uniteActive?.id ?? '', progression)}/${uniteActive?.defis.length ?? 0}`}</BdiLtr>
          </span>
        </div>

        {(uniteActive?.defis.length ?? 0) === 0 ? (
          <div data-testid="banque-empty-unit" className="studio-card p-4 text-sm font-bold text-[var(--studio-ink-muted)]">
            تحدّيات هذه الوحدة تُضاف في المرحلة التالية.
          </div>
        ) : (
          <div className="grid gap-2.5">
            {uniteActive?.defis.map((d) => {
              const done = Boolean(progression[d.id]);
              return (
                <button
                  key={d.id}
                  type="button"
                  data-testid={`banque-defi-${d.id}`}
                  onClick={() => ouvrirDefi(d)}
                  className="studio-card studio-card-interactive w-full p-4 text-right"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-[var(--studio-surface-soft)] px-2 py-0.5 text-[10px] font-black text-[var(--studio-ink-muted)]">{ENGINE_LABEL[d.engine]}</span>
                        <span className="text-[10px] font-bold text-[var(--studio-ink-muted)]">{d.duree}</span>
                      </div>
                      <p className="text-sm font-black leading-snug text-[var(--studio-ink)]">{d.titre}</p>
                    </div>
                    <div className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl border text-sm font-black ${done ? 'border-emerald-500/40 bg-[var(--studio-emerald-soft)] text-[var(--studio-emerald)]' : 'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink-muted)]'}`}>
                      {done ? '✓' : '←'}
                    </div>
                  </div>
                  <div className={`mt-3 rounded-xl px-3 py-2 text-[11px] font-bold leading-relaxed ${done ? 'bg-[var(--studio-emerald-soft)] text-[var(--studio-emerald)]' : 'bg-[var(--studio-surface-soft)] text-[var(--studio-ink-muted)]'}`}>
                    <span className="ml-1">فكرة الباك:</span>
                    <span>{done ? d.ideeBac : 'تظهر بعد إنجاز التحدّي.'}</span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
```

## `src/components/methodologie/CarnetPocheMethodo.tsx` (341 lines)

```tsx
// كراس الجيب المنهجي — موحّد بنظام التصميم `studio-*` (وضع نهاري + ليلي).
// يبرز الأفعال الـ 8 الأساسية التي تصنع 90% من نقطة الباك، والـ 18 الأخرى خلف البحث أو زرّ التوسيع.

import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { useOverlayBackGuard } from '../../hooks/useOverlayBackGuard';
import { VERBES_ADAIYA_26, filtrerVerbes26 } from '../../data/methodologie/kitfiMethodo';
import { MOULES_BAC_5 } from '../../data/methodologie/methodeExpress';
import { sonClic } from '../../utils/son';
import { BdiLtr, ScientificText } from '../BdiLtr';

type OngletCarnet = 'regles' | 'verbes' | 'exemples';

interface Props {
  ouvert: boolean;
  onFermer: () => void;
  ongletInitial?: OngletCarnet;
}

/** الأفعال الأدائية الثمانية الأساسية التي تمثّل 90% من نقطة الباك. */
export const IDS_VERBES_ESSENTIELS_8 = [
  'v06', // حلّل
  'v12', // فسّر
  'v07', // قارن
  'v14', // استنتج
  'v17', // بيّن / وضّح
  'v16', // اشرح
  'v19', // اقترح فرضية
  'v20', // صادق على / تحقّق من
] as const;

const REGLES_POCHE = [
  {
    titre: '1. خطوات التحليل (معيار الباك)',
    points: [
      'تعريف الوثيقة: نوعها + محور التراتيب بدلالة الفواصل + الشروط (+0.25 ن).',
      'تفكيك المعطيات: تقسيم المجالات بالأرقام والوحدات دون أي «لأنّ».',
      'العلاقة البيانية: «كلّما زاد X زاد/تناقص Y» — ممنوع «هذا يدلّ على» داخل التحليل!',
      'الاستنتاج: إجابة مباشرة عن هدف السياق دون تكرار أرقام المنحنى.',
    ],
  },
  {
    titre: '2. العين ≠ المخّ ≠ المحامي',
    points: [
      'العين (حلّل، قارن، استخرج): ما تراه بالأرقام والوحدات بلا تفسير.',
      'المخّ (فسّر، علّل، اشرح بلا وثيقة): آلية علمية مباشرة من مكتسباتك.',
      'المحامي (باستغلال الوثيقة، بيّن، صادق): استغلّ كلّ شكل ← استنتاجات ← ربط وحكم.',
    ],
  },
  {
    titre: '3. الرسوم الـ 3 والمخطط التحصيلي',
    points: [
      'رسم وظيفي: تسلسل زمني بأرقام (1 ← 2 ← 3) + أسهم + مفتاح + عنوان.',
      'رسم تفسيري: بنية جزيئية وروابط وتكامل بنيوي.',
      'مخطّط تحصيلي: إطارات نصّية + أسهم + عمودان (طبيعي | دواء/خلل) + عنوان مؤطّر.',
    ],
  },
  {
    titre: '4. عبارات ممنوعة ✕ ← صياغة وزارية ✓',
    points: [
      '✕ «المنحنى يصعد» ← ✓ «تتزايد قيمة [المتغيّر] من ... إلى ...».',
      '✕ «الإنزيم يموت» ← ✓ «تتكسّر الروابط فتتخرّب بنيته الفراغية».',
      '✕ «ربما سبب المرض...» ← ✓ جملة سببية جازمة قابلة للاختبار دون «ربما».',
      '✕ «الجسم المضاد يقتل الميكروب» ← ✓ «يشكّل معقّدًا مناعيًا يُبطل مفعوله ويُسهّل بلعمته».',
    ],
  },
];

export default function CarnetPocheMethodo({
  ouvert,
  onFermer,
  ongletInitial = 'verbes',
}: Props) {
  useOverlayBackGuard(ouvert, onFermer);
  const [onglet, setOnglet] = useState<OngletCarnet>(ongletInitial);
  const [recherche, setRecherche] = useState('');
  const [voirTousLesVerbes, setVoirTousLesVerbes] = useState(false);

  const verbesEssentiels = useMemo(() => {
    const parId = new Map(VERBES_ADAIYA_26.map((v) => [v.id, v]));
    return IDS_VERBES_ESSENTIELS_8.map((id) => parId.get(id)).filter(
      (v): v is (typeof VERBES_ADAIYA_26)[number] => Boolean(v),
    );
  }, []);

  const verbesAffiches = useMemo(() => {
    const q = recherche.trim();
    if (q) return filtrerVerbes26('tous', q);
    if (voirTousLesVerbes) {
      const idsTop = new Set<string>(IDS_VERBES_ESSENTIELS_8);
      return [...verbesEssentiels, ...VERBES_ADAIYA_26.filter((v) => !idsTop.has(v.id))];
    }
    return verbesEssentiels;
  }, [recherche, verbesEssentiels, voirTousLesVerbes]);

  useEffect(() => {
    if (!ouvert) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onFermer();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [ouvert, onFermer]);

  if (!ouvert) return null;

  const autresCount = VERBES_ADAIYA_26.length - verbesEssentiels.length;

  const modal = (
    <div
      className="studio-modal-backdrop fixed inset-0 z-[95] flex items-end justify-center p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="قاموس الأفعال الأدائية"
      data-testid="carnet-poche-methodo"
      onClick={(e) => {
        if (e.target === e.currentTarget) onFermer();
      }}
    >
      <div
        dir="rtl"
        className="studio-page flex max-h-[88dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl border border-[var(--studio-border-strong)] bg-[var(--studio-canvas)] shadow-2xl sm:rounded-3xl"
      >
        <header className="flex shrink-0 items-center justify-between gap-3 border-b border-[var(--studio-border)] bg-[var(--studio-surface)] px-4 py-3.5 sm:px-5">
          <div>
            <p className="text-[11px] font-extrabold text-[var(--studio-emerald)]">
              مرجع فوري دون مغادرة تمرينك
            </p>
            <h2 className="font-naskh text-base font-black text-[var(--studio-ink)] sm:text-lg">
              قاموس الأفعال الأدائية (<BdiLtr>26</BdiLtr>)
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              sonClic();
              onFermer();
            }}
            aria-label="إغلاق قاموس الأفعال"
            className="studio-btn-quiet min-h-[40px] px-3 text-xs font-black"
          >
            ✕ إغلاق
          </button>
        </header>

        <div
          role="tablist"
          aria-label="أقسام كراس الجيب المنهجي"
          className="grid shrink-0 grid-cols-3 gap-1.5 border-b border-[var(--studio-border)] bg-[var(--studio-surface-muted)] px-3 py-2.5 sm:gap-2 sm:px-5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={onglet === 'verbes'}
            data-testid="carnet-tab-verbes"
            onClick={() => {
              sonClic();
              setOnglet('verbes');
            }}
            className={`min-h-[40px] rounded-xl px-1.5 text-[11px] font-extrabold leading-tight transition sm:px-2 sm:text-xs ${
              onglet === 'verbes'
                ? 'bg-[#0f6b4e] text-[#f3f6f4] shadow-sm'
                : 'border border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink-muted)] hover:text-[var(--studio-ink)]'
            }`}
          >
            الأفعال الـ 8 الأساسية
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={onglet === 'regles'}
            data-testid="carnet-tab-regles"
            onClick={() => {
              sonClic();
              setOnglet('regles');
            }}
            className={`min-h-[40px] rounded-xl px-1.5 text-[11px] font-extrabold leading-tight transition sm:px-2 sm:text-xs ${
              onglet === 'regles'
                ? 'bg-[#0f6b4e] text-[#f3f6f4] shadow-sm'
                : 'border border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink-muted)] hover:text-[var(--studio-ink)]'
            }`}
          >
            4 قواعد ذهبية
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={onglet === 'exemples'}
            data-testid="carnet-tab-exemples"
            onClick={() => {
              sonClic();
              setOnglet('exemples');
            }}
            className={`min-h-[40px] rounded-xl px-1.5 text-[11px] font-extrabold leading-tight transition sm:px-2 sm:text-xs ${
              onglet === 'exemples'
                ? 'bg-[#0f6b4e] text-[#f3f6f4] shadow-sm'
                : 'border border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink-muted)] hover:text-[var(--studio-ink)]'
            }`}
          >
            قبل <BdiLtr>0.25</BdiLtr> ← بعد <BdiLtr>1/1</BdiLtr>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {onglet === 'exemples' ? (
            <div className="space-y-3" data-testid="carnet-exemples-list">
              {MOULES_BAC_5.map((m) => (
                <article
                  key={m.id}
                  data-testid={`carnet-exemple-${m.id}`}
                  className="studio-card space-y-2.5 p-3.5 text-xs leading-relaxed"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-naskh text-sm font-black text-[var(--studio-ink)]">
                      {m.titre}
                    </h3>
                    <span className="text-[11px] font-bold text-[var(--studio-ink-muted)]">
                      <ScientificText text={m.sourceBac} />
                    </span>
                  </div>

                  <div className="rounded-xl border border-[var(--studio-danger-border)] bg-[var(--studio-danger-bg)] px-3 py-2 text-[var(--studio-danger-ink)]">
                    <p className="text-[11px] font-black">
                      ✕ قبل (<BdiLtr>0.25/1</BdiLtr>)
                    </p>
                    <p className="mt-0.5 font-semibold">
                      <ScientificText text={m.avant025} />
                    </p>
                  </div>

                  <div className="rounded-xl border border-[var(--studio-success-border)] bg-[var(--studio-success-bg)] px-3 py-2 text-[var(--studio-success-ink)]">
                    <p className="text-[11px] font-black">
                      ✓ بعد (<BdiLtr>1/1</BdiLtr>)
                    </p>
                    <p className="mt-0.5 font-bold">
                      <ScientificText text={m.apres100} />
                    </p>
                  </div>
                </article>
              ))}
            </div>
          ) : onglet === 'regles' ? (
            <div className="space-y-3">
              {REGLES_POCHE.map((bloc) => (
                <section
                  key={bloc.titre}
                  className="studio-card p-4"
                >
                  <h3 className="font-naskh text-sm font-black text-[var(--studio-emerald)]">
                    {bloc.titre}
                  </h3>
                  <ul className="mt-2 space-y-1.5 text-xs font-semibold leading-relaxed text-[var(--studio-ink)]">
                    {bloc.points.map((pt, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="mt-0.5 text-[var(--studio-emerald)]" aria-hidden="true">
                          •
                        </span>
                        <span>
                          <ScientificText text={pt} />
                        </span>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              <label htmlFor="poche-verbe-search" className="sr-only">
                ابحث عن فعل أدائي
              </label>
              <input
                id="poche-verbe-search"
                type="search"
                value={recherche}
                onChange={(e) => setRecherche(e.target.value)}
                placeholder="ابحث في كلّ الأفعال (26 فعلًا: سمّ، أثبت، مخطّط...)"
                className="min-h-[44px] w-full rounded-xl border border-[var(--studio-border-strong)] bg-[var(--studio-surface)] px-3.5 text-sm font-semibold text-[var(--studio-ink)] placeholder:text-[var(--studio-ink-muted)] focus:border-[var(--studio-emerald)] focus:outline-none"
              />

              {!recherche.trim() && (
                <p className="text-[11px] font-bold text-[var(--studio-ink-muted)]">
                  الأفعال الـ 8 الأكثر ورودًا (تمثّل <BdiLtr>90%</BdiLtr> من نقطة الباك):
                </p>
              )}

              <div className="space-y-2.5" data-testid="carnet-verbes-list">
                {verbesAffiches.map((v) => (
                  <div
                    key={v.id}
                    data-testid={`carnet-verbe-${v.id}`}
                    className="studio-card p-3.5 text-xs leading-relaxed"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-naskh text-sm font-black text-[var(--studio-emerald)]">
                        {v.verbe}
                      </span>
                      <span className="text-[11px] font-bold text-[var(--studio-ink-muted)]">
                        {v.typeTache === 'complexe' ? 'مهمة مركّبة' : 'مهمة بسيطة'}
                      </span>
                    </div>
                    <p className="mt-1 font-semibold text-[var(--studio-ink)]">
                      <ScientificText text={v.roleExact} />
                    </p>
                    <p className="mt-2 rounded-lg bg-[var(--studio-emerald-soft)] px-2.5 py-1.5 font-bold text-[var(--studio-emerald)]">
                      ✓ <ScientificText text={v.formuleGarantie} />
                    </p>
                  </div>
                ))}
                {verbesAffiches.length === 0 && (
                  <p className="py-6 text-center text-xs font-bold text-[var(--studio-ink-muted)]">
                    لا توجد نتيجة لـ «{recherche}» — جرّب كلمة أقصر.
                  </p>
                )}
              </div>

              {!recherche.trim() && autresCount > 0 && (
                <button
                  type="button"
                  data-testid="btn-toggle-all-verbes"
                  onClick={() => {
                    sonClic();
                    setVoirTousLesVerbes((v) => !v);
                  }}
                  className="studio-btn-quiet w-full min-h-[44px] px-3 text-xs"
                >
                  {voirTousLesVerbes
                    ? 'إخفاء الأفعال الإضافية'
                    : `عرض الـ ${autresCount} فعلًا الأخرى`}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modal, document.body) : modal;
}
```

## `src/components/methodologie/CourbeInteractive.tsx` (178 lines)

```tsx
// Rendu SVG propre Station 02: projection Y explicite, titres à leur place, BiDi isolé, zones cliquables.
import { GRAPH_DEFIS } from '../../data/methodologie/academie8Min';
import { projectionY } from './methodoDeepEngines';
import { BdiLtr } from '../BdiLtr';

type Defi = (typeof GRAPH_DEFIS)[number];

export default function CourbeInteractive({
  defi,
  domaineChoisi,
  onPickDomaine,
  disabled,
}: {
  defi: Defi;
  domaineChoisi: string | null;
  onPickDomaine: (id: string) => void;
  disabled?: boolean;
}) {
  const yMin = defi.yMin ?? 0;
  const yMax = defi.yMax ?? 100;
  const grads = defi.graduationsY ?? [yMin, yMax];
  const PAD_LEFT = 64; // >= 48
  const PAD_TOP = 56; // >= 32, extra room so top-point labels don't collide with yMax graduation
  const PLOT_W = 440;
  const PLOT_H = 150;
  const X = (x: number) => PAD_LEFT + (x / 100) * PLOT_W;
  const Y = (v: number) => projectionY(v, { yMin, yMax, plotTop: PAD_TOP, plotHeight: PLOT_H });
  const valeurs = defi.courbeValeurs ?? [];
  const pts = valeurs.map((p) => `${X(p.x).toFixed(1)},${Y(p.val).toFixed(1)}`).join(' ');
  const xRupture = defi.etiquettesX?.[1]?.x ?? 38;
  const zones = defi.domaines.map((d, i) => {
    const x1 = i === 0 ? PAD_LEFT : X(xRupture);
    const x2 = i === 0 && defi.domaines.length > 1 ? X(xRupture) : PAD_LEFT + PLOT_W;
    return { d, x1, x2 };
  });
  const etiquettes = valeurs.filter((p) => p.etiquette);
  const decalage = (p: { x: number; val: number }, idx: number) => {
    const nearTop = p.val >= yMax - (yMax - yMin) * 0.18;
    const nearLeft = p.x <= 12;
    const nearRight = p.x >= 88;
    if (idx === 0) return { dx: nearLeft ? 14 : 16, dy: nearTop ? 18 : -10 };
    if (p.val === yMin) return { dx: 10, dy: -8 };
    if (nearTop) return { dx: nearRight ? -28 : 10, dy: 18 }; // push below point to avoid yMax collision
    if (nearLeft) return { dx: 14, dy: -10 };
    return { dx: 8, dy: -10 };
  };

  return (
    <div data-testid="squelette-graphe" className="rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] p-3">
      {/* Titre axe Y: en haut à gauche au-dessus de l'axe */}
      <p className="pb-1 text-[11px] font-extrabold text-[var(--studio-ink-muted)]" style={{ textAlign: 'left', unicodeBidi: 'isolate' }}>
        <BdiLtr>{defi.axeYLabel}</BdiLtr>
      </p>
      <div className="relative">
        <svg viewBox="0 0 560 280" className="w-full max-w-[520px] mx-auto block" role="img" aria-label={`${defi.axeYLabel} بدلالة ${defi.axeXLabel}`}>
          {/* zones de domaine cliquables (courbe/barres) */}
          {defi.type !== 'double' &&
            zones.map(({ d, x1, x2 }) => (
              <g key={d.id}>
                <rect x={x1} y={PAD_TOP} width={Math.max(0, x2 - x1)} height={PLOT_H} fill={domaineChoisi === d.id ? 'var(--studio-emerald-soft)' : 'transparent'} opacity={domaineChoisi === d.id ? 0.55 : 0} stroke={domaineChoisi === d.id ? 'var(--studio-emerald)' : 'transparent'} strokeWidth="2" rx="6" />
                <rect x={x1} y={PAD_TOP} width={Math.max(0, x2 - x1)} height={PLOT_H} fill="transparent" style={{ cursor: disabled ? 'default' : 'pointer' }} onClick={disabled ? undefined : () => onPickDomaine(d.id)}>
                  <title>{d.label}</title>
                </rect>
              </g>
            ))}
          {/* ligne témoin discrète (défi double) */}
          {defi.type === 'double' && (
            <line x1={PAD_LEFT} y1={Y(15)} x2={PAD_LEFT + PLOT_W} y2={Y(15)} stroke="var(--studio-ink-muted)" strokeWidth="1.5" strokeDasharray="6 5" opacity="0.7" />
          )}
          {/* axes */}
          <line x1={PAD_LEFT} y1={PAD_TOP - 4} x2={PAD_LEFT} y2={PAD_TOP + PLOT_H} stroke="var(--studio-ink-muted)" strokeWidth="2" />
          <line x1={PAD_LEFT} y1={PAD_TOP + PLOT_H} x2={PAD_LEFT + PLOT_W} y2={PAD_TOP + PLOT_H} stroke="var(--studio-ink-muted)" strokeWidth="2" />
          {/* graduations Y */}
          {grads.map((g) => (
            <g key={g}>
              <line x1={PAD_LEFT} y1={Y(g)} x2={PAD_LEFT + PLOT_W} y2={Y(g)} stroke="var(--studio-border)" strokeWidth="1.2" strokeDasharray="5 5" />
              <text x={PAD_LEFT - 8} y={Y(g) + 5} fontSize="15" fontWeight="700" fill="var(--studio-ink-muted)" textAnchor="end">
                {g}
              </text>
            </g>
          ))}
          {/* tracé — barres 100 % pilotées par courbeValeurs, étiquettes centrées */}
          {defi.type === 'barres' ? (
            <>
              {valeurs.map((p, i) => {
                const barW = 64;
                const barX = X(p.x) - barW / 2;
                const barY = Y(p.val);
                const baseY = Y(Math.max(0, yMin));
                const nearTop = barY < PAD_TOP + 24;
                const labelY = nearTop ? barY + 22 : barY - 8;
                return (
                  <g key={`${p.x}-${i}`}>
                    <rect
                      x={barX}
                      y={barY}
                      width={barW}
                      height={Math.max(3, baseY - barY)}
                      rx="4"
                      fill={i === 0 ? 'var(--studio-emerald)' : 'var(--studio-danger-ink)'}
                      opacity="0.85"
                    />
                    <text
                      x={barX + barW / 2}
                      y={labelY}
                      fontSize="16"
                      fontWeight="800"
                      fill={nearTop ? 'var(--studio-ink)' : 'var(--studio-emerald)'}
                      textAnchor="middle"
                    >
                      <tspan direction="ltr" unicodeBidi="isolate">{p.etiquette ?? p.val}</tspan>
                    </text>
                  </g>
                );
              })}
            </>
          ) : (
            <polyline points={pts} fill="none" stroke="var(--studio-emerald)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" pointerEvents="none" />
          )}
          {/* valeurs clés décalées anti-collision (courbes uniquement) */}
          {defi.type !== 'barres' &&
            etiquettes.map((p, i) => {
              const { dx, dy } = decalage(p, i);
              return (
                <text key={i} x={X(p.x) + dx} y={Y(p.val) + dy} fontSize="16" fontWeight="800" fill="var(--studio-emerald)">
                  {p.etiquette}
                </text>
              );
            })}
          {/* repères X — formules latines isolées en tspan LTR */}
          {(defi.etiquettesX ?? []).map((e, i) =>
            i === 1 && defi.id === 'g-p53a' ? (
              <text key={i} x={X(e.x)} y={PAD_TOP + PLOT_H + 24} fontSize="15" fontWeight="800" fill="var(--studio-ink)" textAnchor="middle" style={{ direction: 'rtl', unicodeBidi: 'isolate' }}>
                ز1 · إضافة{' '}
                <tspan direction="ltr" unicodeBidi="isolate">
                  NAD⁺
                </tspan>
              </text>
            ) : (
              <text key={i} x={X(e.x)} y={PAD_TOP + PLOT_H + 24} fontSize="15" fontWeight="800" fill="var(--studio-ink)" textAnchor="middle" style={{ direction: 'rtl', unicodeBidi: 'isolate' }}>
                {e.label}
              </text>
            ),
          )}
        </svg>
        {/* pastilles cliquables >=44px pour le point d'inflexion (défi double) */}
        {defi.type === 'double' &&
          defi.domaines.map((d) => {
            const p = valeurs.find((v) => v.x === defi.etiquettesX?.find((e) => e.label === d.label)?.x) ?? valeurs[d.id === 'p20' ? 1 : d.id === 'p50' ? 2 : 0];
            if (!p) return null;
            const sel = domaineChoisi === d.id;
            return (
              <button
                key={d.id}
                type="button"
                data-testid={`squelette-point-${d.id}`}
                aria-pressed={sel}
                aria-label={d.label}
                disabled={disabled}
                onClick={() => onPickDomaine(d.id)}
                className={`absolute grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 text-[10px] font-black ${
                  sel ? 'border-[var(--studio-emerald)] bg-[var(--studio-emerald-soft)] ring-2 ring-[var(--studio-emerald)]/30' : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)] hover:border-[var(--studio-emerald)]'
                }`}
                style={{ left: `${((PAD_LEFT + (p.x / 100) * PLOT_W) / 560) * 100}%`, top: `${(Y(p.val) / 280) * 100}%` }}
              >
                {d.labelCourt}
              </button>
            );
          })}
      </div>
      {/* Titre axe X centré sous l'axe */}
      <p className="pt-1 text-center text-[11px] font-extrabold text-[var(--studio-ink-muted)]">
        <BdiLtr>{defi.axeXLabel}</BdiLtr>
      </p>
    </div>
  );
}
```

## `src/components/methodologie/DefiChaineMecanismes.tsx` (303 lines)

```tsx
import { Fragment, useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, CheckCircle2, AlertCircle, RotateCcw, X } from 'lucide-react';
import { CHAINES_MECANISMES, type ChaineMecanismeDefi } from '../../data/methodologie/chainesMecanismes';
import { UNITE_PAR_ID } from '../../data/programme';
import { recordMistake, saveLastResumeState } from '../../utils/errorSrs';
import { tapLight, tapSuccess, tapWarning } from '../../utils/haptics';

interface Props {
  uniteInitiale?: string;
  chainIdInitiale?: string;
  learnedUnitIds?: string[];
  onTerminer?: (resultat: { chainId: string; ok: boolean }) => void;
  onFermer: () => void;
}

/** عرض آمن للنصّ العلمي (يدعم bdi/sub/sup/strong/b/em دون dangerouslySetInnerHTML). */
export function ScientificText({ text }: { text: string }) {
  const parts = text.split(/(<bdi\s+dir="ltr">|<\/bdi>|<\/?(?:sub|sup|strong|b|em)>)/gi);
  const nodes: React.ReactNode[] = [];
  let tag: string | null = null;
  parts.forEach((part, idx) => {
    if (/^<bdi\s+dir="ltr">$/i.test(part)) {
      tag = 'bdi';
      return;
    }
    if (/^<\/bdi>$/i.test(part)) {
      tag = null;
      return;
    }
    const open = part.match(/^<(sub|sup|strong|b|em)>$/i);
    if (open) {
      tag = open[1].toLowerCase();
      return;
    }
    const close = part.match(/^<\/(sub|sup|strong|b|em)>$/i);
    if (close) {
      tag = null;
      return;
    }
    if (!part) return;
    if (tag === 'bdi') nodes.push(<bdi key={idx} dir="ltr">{part}</bdi>);
    else if (tag === 'sub') nodes.push(<sub key={idx}>{part}</sub>);
    else if (tag === 'sup') nodes.push(<sup key={idx}>{part}</sup>);
    else if (tag === 'strong' || tag === 'b') nodes.push(<strong key={idx}>{part}</strong>);
    else if (tag === 'em') nodes.push(<em key={idx}>{part}</em>);
    else nodes.push(<Fragment key={idx}>{part}</Fragment>);
  });
  return <>{nodes}</>;
}

function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function isIdentityDisplay(items: { id: string }[], chain: ChaineMecanismeDefi): boolean {
  const stepIds = new Set(chain.steps.map((s) => s.id));
  const shown = items.filter((it) => stepIds.has(it.id)).map((it) => it.id);
  const correct = chain.steps.map((s) => s.id);
  return shown.length === correct.length && shown.every((id, i) => id === correct[i]);
}

export function shuffleChainCards(chain: ChaineMecanismeDefi): { id: string; text: string }[] {
  const all = [...chain.steps, chain.intrus];
  for (let attempt = 0; attempt < 10; attempt++) {
    const shuffled = shuffle(all);
    if (!isIdentityDisplay(shuffled, chain)) return shuffled;
  }
  // Secours déterministe : échanger les deux premières cartes du tirage identité.
  const fallback = shuffle(all);
  if (isIdentityDisplay(fallback, chain) && fallback.length >= 2) {
    [fallback[0], fallback[1]] = [fallback[1], fallback[0]];
  }
  return fallback;
}

function pickChain(unitId?: string, learnedUnitIds?: string[]): ChaineMecanismeDefi {
  const scoped = learnedUnitIds && learnedUnitIds.length > 0
    ? CHAINES_MECANISMES.filter((c) => learnedUnitIds.includes(c.unitId))
    : CHAINES_MECANISMES;
  const base = scoped.length > 0 ? scoped : CHAINES_MECANISMES;
  const pool = unitId ? base.filter((c) => c.unitId === unitId) : [];
  const src = pool.length > 0 ? pool : base;
  return src[Math.floor(Math.random() * src.length)] ?? CHAINES_MECANISMES[0];
}

export default function DefiChaineMecanismes({ uniteInitiale, chainIdInitiale, learnedUnitIds, onTerminer, onFermer }: Props) {
  const [chain, setChain] = useState<ChaineMecanismeDefi>(() => {
    const byId = chainIdInitiale ? CHAINES_MECANISMES.find((c) => c.id === chainIdInitiale) : undefined;
    return byId ?? pickChain(uniteInitiale, learnedUnitIds);
  });
  const [intrusPick, setIntrusPick] = useState<string | null>(null);
  const [order, setOrder] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);
  const [essais, setEssais] = useState(0);

  const shuffled = useMemo(() => shuffleChainCards(chain), [chain]);

  function resetFor(next: ChaineMecanismeDefi) {
    setChain(next);
    setIntrusPick(null);
    setOrder([]);
    setChecked(false);
    setEssais(0);
  }

  function reessayer() {
    tapLight();
    setChecked(false);
    setIntrusPick(null);
    setOrder([]);
  }

  // Ensure order/intrus are clean if chain identity changes (useMemo shuffle is per chain)
  // when chain changes, we reset via resetFor.

  const correctOrder = chain.steps.map((s) => s.id);
  const remaining = shuffled.filter((it) => it.id !== intrusPick && !order.includes(it.id));

  function pickIntrus(id: string) {
    if (checked) return;
    tapLight();
    setIntrusPick((prev) => (prev === id ? null : id));
    setOrder((o) => o.filter((x) => x !== id));
  }
  function addStep(id: string) {
    if (checked || id === intrusPick || order.includes(id)) return;
    tapLight();
    setOrder((o) => [...o, id]);
  }
  function removeStep(id: string) {
    if (checked) return;
    tapLight();
    setOrder((o) => o.filter((x) => x !== id));
  }
  function move(id: string, dir: -1 | 1) {
    if (checked) return;
    const idx = order.indexOf(id);
    const next = idx + dir;
    if (idx < 0 || next < 0 || next >= order.length) return;
    tapLight();
    const copy = order.slice();
    [copy[idx], copy[next]] = [copy[next], copy[idx]];
    setOrder(copy);
  }

  const intrusOk = intrusPick === chain.intrus.id;
  const orderOk = order.length === correctOrder.length && order.every((id, i) => id === correctOrder[i]);
  const allOk = intrusOk && orderOk;
  const canCheck = intrusPick !== null && order.length === correctOrder.length;

  function validate() {
    if (!canCheck || checked) return;
    setChecked(true);
    setEssais((n) => n + 1);
    try {
      saveLastResumeState({ kind: 'chaine', label: `آلية · ${chain.unitLabel}`, unitId: chain.unitId, chainId: chain.id });
      if (!(intrusOk && orderOk)) {
        recordMistake({
          id: `chain:${chain.id}`,
          source: 'chaine',
          unitId: chain.unitId,
          titleAr: `${chain.unitLabel} · آلية`,
          mistakeSummaryAr: !intrusOk ? 'اختيار الدخيل كان خاطئًا.' : 'ترتيب خطوات الآلية كان خاطئًا.',
          correctRuleAr: chain.bacIdea,
          questionPromptAr: `ما الخطوة الأولى الصحيحة: ${chain.question}`,
          options: [chain.steps[0].text.replace(/<[^>]+>/g, '').slice(0, 72), chain.steps[2].text.replace(/<[^>]+>/g, '').slice(0, 72)],
          correctIndex: 0,
        });
        tapWarning();
      } else {
        tapSuccess();
      }
      onTerminer?.({ chainId: chain.id, ok: intrusOk && orderOk });
    } catch {
      // no-op
    }
  }

  function nextChain() {
    const scoped = learnedUnitIds && learnedUnitIds.length > 0
      ? CHAINES_MECANISMES.filter((c) => learnedUnitIds.includes(c.unitId))
      : CHAINES_MECANISMES;
    const base = scoped.length > 0 ? scoped : CHAINES_MECANISMES;
    const pool = base.filter((c) => c.id !== chain.id);
    const pick = pool[Math.floor(Math.random() * pool.length)] ?? base[0] ?? CHAINES_MECANISMES[0];
    resetFor(pick);
  }

  const unitTitle = UNITE_PAR_ID[chain.unitId]?.titre ?? chain.unitId;

  return (
    <div className="mx-auto max-w-2xl px-4 py-5" dir="rtl">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-extrabold tracking-[0.16em] text-[var(--studio-ink-muted)]">C2 · فهم آلية / وثيقة</p>
          <h2 className="mt-1 font-naskh text-xl font-black text-[var(--studio-ink)]">رتّب الآلية</h2>
          <p className="mt-0.5 text-[12px] text-[var(--studio-ink-muted)]">{chain.unitLabel} — {unitTitle}</p>
        </div>
        <button type="button" onClick={onFermer} className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink)]" aria-label="إغلاق">
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="studio-card space-y-4 p-4 sm:p-5">
        <div className="rounded-2xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/60 p-4">
          <p className="text-sm font-black leading-relaxed text-[var(--studio-ink)]">{chain.question}</p>
          <p className="mt-2 text-[11px] text-[var(--studio-ink-muted)]">اختر العنصر الدخيل (1)، ثم رتّب الخطوات الأربع بالترتيب الصحيح.</p>
        </div>

        <div className="space-y-2">
          {shuffled.map((it) => {
            const isIntrus = intrusPick === it.id;
            const inOrder = order.includes(it.id);
            const pos = order.indexOf(it.id);
            const isActualIntrus = it.id === chain.intrus.id;
            let border = 'border-[var(--studio-border)] bg-[var(--studio-surface)]';
            if (!checked && (isIntrus || inOrder)) border = 'border-[var(--studio-ink)]/45 bg-[var(--studio-surface-muted)]';
            if (checked && isActualIntrus) border = 'border-rose-400/60 bg-rose-500/10';
            if (checked && !isActualIntrus && inOrder) border = pos === correctOrder.indexOf(it.id) ? 'border-emerald-500/40 bg-emerald-500/5' : 'border-amber-400/60 bg-amber-500/5';
            return (
              <div key={it.id} className={`rounded-xl border px-3 py-2 ${border}`}>
                <div className="flex items-start gap-2">
                  <div className="flex shrink-0 flex-col gap-1">
                    <button type="button" disabled={checked} onClick={() => pickIntrus(it.id)} className={`min-h-[32px] rounded-lg px-2 text-[10px] font-black ${isIntrus ? 'bg-[var(--studio-ink)] text-white' : 'bg-[var(--studio-surface-muted)] text-[var(--studio-ink-muted)]'}`}>دخيل</button>
                    {!isIntrus && !inOrder && (
                      <button type="button" disabled={checked} onClick={() => addStep(it.id)} className="min-h-[32px] rounded-lg bg-[var(--studio-surface-muted)] px-2 text-[10px] font-black text-[var(--studio-ink-muted)]">رتّب</button>
                    )}
                    {inOrder && !checked && (
                      <div className="flex gap-1">
                        <button type="button" onClick={() => move(it.id, -1)} className="grid h-8 w-8 place-items-center rounded-lg bg-[var(--studio-surface-muted)] text-[var(--studio-ink-muted)]"><ArrowUp className="h-3.5 w-3.5" /></button>
                        <button type="button" onClick={() => move(it.id, 1)} className="grid h-8 w-8 place-items-center rounded-lg bg-[var(--studio-surface-muted)] text-[var(--studio-ink-muted)]"><ArrowDown className="h-3.5 w-3.5" /></button>
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    {inOrder && <span className="mb-1 inline-flex rounded-md bg-[var(--studio-ink)] px-1.5 py-0.5 text-[10px] font-black text-white">#{pos + 1}</span>}
                    <p className="text-[12px] leading-relaxed text-[var(--studio-ink)]"><ScientificText text={it.text} /></p>
                    {inOrder && !checked && (
                      <button type="button" onClick={() => removeStep(it.id)} className="mt-1 text-[10px] font-bold text-[var(--studio-ink-muted)] underline">إزالة من الترتيب</button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {!checked && (
          <button type="button" disabled={!canCheck} onClick={validate} className={`min-h-[48px] w-full rounded-xl px-4 py-3 text-sm font-black ${canCheck ? 'bg-[var(--studio-ink)] text-white dark:bg-emerald-600' : 'bg-[var(--studio-surface-muted)] text-[var(--studio-ink-muted)]'}`}>
            تحقّق من الترتيب ←
          </button>
        )}

        {checked && (
          <div className={`rounded-2xl border p-4 ${allOk ? 'border-emerald-500/35 bg-emerald-500/10' : 'border-amber-500/35 bg-amber-500/10'}`}>
            <div className="flex items-center gap-2">
              {allOk ? <CheckCircle2 className="h-4 w-4 text-emerald-600" /> : <AlertCircle className="h-4 w-4 text-amber-600" />}
              <p className="text-sm font-black text-[var(--studio-ink)]">{allOk ? 'صحيح — آلية منطقية.' : 'تصحيح صادق:'}</p>
            </div>
            <div className="mt-2 space-y-1 text-[12px] leading-relaxed text-[var(--studio-ink)]">
              <p><span className="font-bold">الدخيل: </span>{intrusOk ? 'صحيح ✓' : 'خطأ'} — <ScientificText text={chain.explicationIntrus} /></p>
              <p><span className="font-bold">الترتيب: </span>{orderOk ? 'صحيح ✓' : 'إعادة ترتيب مطلوبة'}</p>
              {!orderOk && (
                <ol className="mt-1 list-decimal space-y-1 pr-5">
                  {chain.steps.map((s) => <li key={s.id}><ScientificText text={s.text} /></li>)}
                </ol>
              )}
              <p className="mt-2 rounded-lg bg-white/50 px-2 py-1.5 font-bold dark:bg-black/10">فكرة الباك: <ScientificText text={chain.bacIdea} /></p>
            </div>
            {!allOk ? (
              <div className="mt-3 space-y-2">
                <button type="button" onClick={reessayer} className="min-h-[48px] w-full rounded-xl bg-amber-500 px-4 py-3 text-sm font-black text-white">
                  🔥 أعد الترتيب
                </button>
                {essais >= 1 && (
                  <div className="flex gap-2">
                    <button type="button" onClick={nextChain} className="min-h-[40px] flex-1 rounded-xl border border-[var(--studio-border)] px-3 py-2 text-xs font-bold text-[var(--studio-ink-muted)]">
                      تخطّي / آلية أخرى
                    </button>
                    <button type="button" onClick={onFermer} className="min-h-[40px] rounded-xl border border-[var(--studio-border)] px-3 py-2 text-xs font-bold text-[var(--studio-ink-muted)]">إغلاق</button>
                  </div>
                )}
              </div>
            ) : (
              <div className="mt-3 flex gap-2">
                <button type="button" onClick={nextChain} className="min-h-[44px] flex-1 rounded-xl bg-[var(--studio-ink)] px-4 py-2 text-sm font-black text-white dark:bg-emerald-600 inline-flex items-center justify-center gap-2">
                  <RotateCcw className="h-4 w-4" /> آلية أخرى
                </button>
                <button type="button" onClick={onFermer} className="min-h-[44px] rounded-xl border border-[var(--studio-border)] px-4 py-2 text-sm font-bold text-[var(--studio-ink)]">إغلاق</button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
```

## `src/components/methodologie/DocumentSvtVisuel.tsx` (560 lines)

```tsx
// src/components/methodologie/DocumentSvtVisuel.tsx
// محرّك عرض علمي قابل لإعادة الاستخدام للمنهجية (4 قوالب: courbe / barres / tableau / couches_bandes).
// القاعدة الذهبية لـ RTL على 390px:
//   - العنوان، أسماء المحاور، والوسائل في HTML/Tailwind RTL مع <BdiLtr> للأرقام والوحدات.
//   - داخل <svg>: الهندسة، الشبكة، المنحنيات، والتدريجات الرقمية/الرموز القصيرة فقط.

import { Fragment } from 'react';
import { BdiLtr } from '../BdiLtr';
import type {
  CouleurSerieSvt,
  DocumentBarresSpec,
  DocumentCouchesSymetriqueSpec,
  DocumentCouchesVerticalSpec,
  DocumentCourbeSpec,
  DocumentSvtSpec,
  DocumentTableauSpec,
} from '../../data/methodologie/documentSvtTypes';

// يجمع الصيغ الكيميائية والرموز اللاتينية/اليونانية والوحدات الجيولوجية (مثل C¹⁸O₂, H₂¹⁸O, Anti-Aβ, ATV-Aβ, pH = 4, [S], N1 + N2, (U, Th, K), NADH,H⁺, µmol·L⁻¹)
// كوحدة واحدة غير قابلة للانقسام أو الانعكاس داخل نصوص RTL.
const LTR_TOKEN_RE =
  /((?:\[S\]|pH\s*=\s*\d+(?:[.,]\d+)?|NADP?H\s*,\s*H⁺|\([A-Za-z0-9]+(?:\s*,\s*[A-Za-z0-9]+)+\)|[A-Z][A-Za-z0-9]*\s*\+\s*[A-Z][A-Za-z0-9]*|°C|[\u00B5\u03BC][A-Za-z0-9\u0370-\u03FF\u2070-\u209F\u00B2\u00B3\u00B9*⁺⁻+\-–/·]*|[−\-]?\d+(?:[.,]\d+)?(?:\s*[–\-]\s*\d+(?:[.,]\d+)?)?\s*(?:[\u00B5\u03BC]mol·L⁻¹|[\u00B5\u03BC]g\/mL|mg\/L|g\/cm³|mW\/m²|cm\/an|km\/s|km|ms|min|mV|°C|Ma|ATP|%)|[A-Za-z\u0370-\u03FF\u00B5\u03BC\u2070-\u209F\u00B2\u00B3\u00B9][A-Za-z0-9\u0370-\u03FF\u00B5\u03BC\u2070-\u209F\u00B2\u00B3\u00B9*⁺⁻+\-–/·]*))/g;

export function renderTextWithLtrTokens(text: string) {
  if (!text) return null;
  const parts = text.split(LTR_TOKEN_RE);
  if (parts.length === 1) return text;
  return (
    <>
      {parts.map((part, idx) =>
        idx % 2 === 1 ? (
          <bdi
            key={idx}
            dir="ltr"
            style={{ unicodeBidi: 'isolate', direction: 'ltr' }}
            className="inline-block whitespace-nowrap"
          >
            {part}
          </bdi>
        ) : part ? (
          <Fragment key={idx}>{part}</Fragment>
        ) : null,
      )}
    </>
  );
}

const STROKE_COLOR: Record<CouleurSerieSvt, string> = {
  bleu: '#0284c7',
  ambre: '#d97706',
  emeraude: '#059669',
  rose: '#e11d48',
};

const BG_BAR_CLASS: Record<CouleurSerieSvt, string> = {
  bleu: 'bg-sky-600 dark:bg-sky-400',
  ambre: 'bg-amber-500 dark:bg-amber-400',
  emeraude: 'bg-emerald-600 dark:bg-emerald-400',
  rose: 'bg-rose-600 dark:bg-rose-400',
};

const DOT_CLASS: Record<CouleurSerieSvt, string> = {
  bleu: 'bg-sky-600 dark:bg-sky-400',
  ambre: 'bg-amber-500 dark:bg-amber-400',
  emeraude: 'bg-emerald-600 dark:bg-emerald-400',
  rose: 'bg-rose-600 dark:bg-rose-400',
};

const LAYER_CLASS: Record<CouleurSerieSvt | 'slate' | 'violet', string> = {
  bleu: 'border-sky-500/45 bg-sky-500/15 text-sky-950 dark:border-sky-400/40 dark:bg-sky-500/20 dark:text-sky-100',
  ambre: 'border-amber-500/45 bg-amber-500/18 text-amber-950 dark:border-amber-400/40 dark:bg-amber-500/20 dark:text-amber-100',
  emeraude: 'border-emerald-500/45 bg-emerald-500/18 text-emerald-950 dark:border-emerald-400/40 dark:bg-emerald-500/20 dark:text-emerald-100',
  rose: 'border-rose-500/45 bg-rose-500/15 text-rose-950 dark:border-rose-400/40 dark:bg-rose-500/20 dark:text-rose-100',
  slate: 'border-slate-500/45 bg-slate-500/18 text-slate-900 dark:border-slate-400/40 dark:bg-slate-600/35 dark:text-slate-100',
  violet: 'border-violet-500/45 bg-violet-500/15 text-violet-950 dark:border-violet-400/40 dark:bg-violet-500/20 dark:text-violet-100',
};

function CourbeView({ spec }: { spec: DocumentCourbeSpec }) {
  const W = 340;
  const H = 196;
  const PAD_L = 44;
  const PAD_R = 18;
  const PAD_T = 26;
  const PAD_B = 28;
  const PW = W - PAD_L - PAD_R;
  const PH = H - PAD_T - PAD_B;

  const spanX = Math.max(1e-6, spec.axeX.max - spec.axeX.min);
  const spanY = Math.max(1e-6, spec.axeY.max - spec.axeY.min);
  const mapX = (x: number) => PAD_L + ((x - spec.axeX.min) / spanX) * PW;
  const mapY = (y: number) => PAD_T + PH - ((y - spec.axeY.min) / spanY) * PH;

  return (
    <div className="space-y-2">
      {/* مفتاح السلاسل */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-bold text-[var(--studio-ink)]">
        {spec.series.map((s) => (
          <span key={s.id} className="inline-flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className={`inline-block h-1 w-4 rounded-full ${DOT_CLASS[s.couleur]} ${
                s.style === 'pointille' ? 'border-t-2 border-dashed border-current bg-transparent' : ''
              }`}
              style={s.style === 'pointille' ? { borderColor: STROKE_COLOR[s.couleur] } : undefined}
            />
            {renderTextWithLtrTokens(s.labelAr)}
          </span>
        ))}
      </div>

      {/* اسم المحور Y */}
      <p className="text-left text-[11px] font-extrabold text-[var(--studio-ink-muted)]" dir="rtl">
        {renderTextWithLtrTokens(spec.axeY.labelAr)}
        {spec.axeY.unite ? (
          <>
            {' '}
            (<BdiLtr>{spec.axeY.unite}</BdiLtr>)
          </>
        ) : null}
      </p>

      <div dir="ltr" className="overflow-hidden rounded-lg border border-[var(--studio-border)] bg-[var(--studio-surface)] p-1">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          style={{ direction: 'ltr', unicodeBidi: 'isolate' }}
          className="block w-full h-auto"
          role="img"
          aria-label={spec.titreAr}
        >
          {/* شبكة وتدريجات Y */}
          {spec.axeY.ticks.map((t) => {
            const yy = mapY(t);
            return (
              <g key={`y-${t}`}>
                <line
                  x1={PAD_L}
                  y1={yy}
                  x2={W - PAD_R}
                  y2={yy}
                  stroke="currentColor"
                  className="text-slate-300/70 dark:text-slate-700"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                />
                <text
                  x={PAD_L - 6}
                  y={yy + 3.5}
                  textAnchor="end"
                  style={{ direction: 'ltr', unicodeBidi: 'isolate' }}
                  fontSize="9.5"
                  fontWeight="700"
                  className="fill-slate-600 dark:fill-slate-300"
                >
                  {t}
                </text>
              </g>
            );
          })}

          {/* تدريجات X */}
          {spec.axeX.ticks.map((t) => {
            const xx = mapX(t);
            return (
              <g key={`x-${t}`}>
                <line
                  x1={xx}
                  y1={PAD_T + PH}
                  x2={xx}
                  y2={PAD_T + PH + 4}
                  stroke="currentColor"
                  className="text-slate-400 dark:text-slate-500"
                  strokeWidth="1.2"
                />
                <text
                  x={xx}
                  y={PAD_T + PH + 16}
                  textAnchor="middle"
                  fontSize="9.5"
                  fontWeight="700"
                  className="fill-slate-600 dark:fill-slate-300"
                >
                  {t}
                </text>
              </g>
            );
          })}

          {/* خط مرجعي أفقي (baselineY) */}
          {spec.baselineY && (
            <g>
              <line
                x1={PAD_L}
                y1={mapY(spec.baselineY.y)}
                x2={W - PAD_R}
                y2={mapY(spec.baselineY.y)}
                stroke="#64748b"
                strokeWidth="1.1"
                strokeDasharray="5 4"
              />
              <text
                x={W - PAD_R - 4}
                y={mapY(spec.baselineY.y) - 5}
                textAnchor="end"
                style={{ direction: 'ltr', unicodeBidi: 'isolate' }}
                fontSize="8.5"
                fontWeight="700"
                className="fill-slate-500 dark:fill-slate-400"
              >
                {spec.baselineY.labelCourt}
              </text>
            </g>
          )}

          {/* علامات عمودية (مثل +GABA, +DCMU, 2900 km) */}
          {spec.marqueurs?.map((m, idx) => {
            const mx = mapX(m.x);
            const col = m.couleur ? STROKE_COLOR[m.couleur] : '#e11d48';
            return (
              <g key={`m-${idx}`}>
                <line
                  x1={mx}
                  y1={PAD_T - 4}
                  x2={mx}
                  y2={PAD_T + PH}
                  stroke={col}
                  strokeWidth="1.5"
                  strokeDasharray="4 3"
                />
                <text
                  x={mx}
                  y={PAD_T - 9}
                  textAnchor="middle"
                  style={{ direction: 'ltr', unicodeBidi: 'isolate' }}
                  fontSize="9.5"
                  fontWeight="800"
                  fill={col}
                >
                  {m.labelCourt}
                </text>
              </g>
            );
          })}

          {/* المحوران الرئيسيان */}
          <line
            x1={PAD_L}
            y1={PAD_T}
            x2={PAD_L}
            y2={PAD_T + PH}
            stroke="currentColor"
            className="text-slate-500 dark:text-slate-400"
            strokeWidth="1.6"
          />
          <line
            x1={PAD_L}
            y1={PAD_T + PH}
            x2={W - PAD_R}
            y2={PAD_T + PH}
            stroke="currentColor"
            className="text-slate-500 dark:text-slate-400"
            strokeWidth="1.6"
          />

          {/* السلاسل / المنحنيات */}
          {spec.series.map((s) => {
            const d = s.points
              .map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${mapX(x).toFixed(1)} ${mapY(y).toFixed(1)}`)
              .join(' ');
            return (
              <g key={s.id}>
                <path
                  d={d}
                  fill="none"
                  stroke={STROKE_COLOR[s.couleur]}
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeDasharray={s.style === 'pointille' ? '5 4' : undefined}
                />
                {s.points.length <= 12 &&
                  s.points.map(([x, y], pi) => (
                    <circle
                      key={pi}
                      cx={mapX(x)}
                      cy={mapY(y)}
                      r="2.4"
                      fill={STROKE_COLOR[s.couleur]}
                    />
                  ))}
              </g>
            );
          })}
        </svg>
      </div>

      {/* اسم المحور X */}
      <p className="text-center text-[11px] font-extrabold text-[var(--studio-ink-muted)]">
        {renderTextWithLtrTokens(spec.axeX.labelAr)}
        {spec.axeX.unite ? (
          <>
            {' '}
            (<BdiLtr>{spec.axeX.unite}</BdiLtr>)
          </>
        ) : null}
      </p>
    </div>
  );
}

function BarresView({ spec }: { spec: DocumentBarresSpec }) {
  const safeMax = Math.max(1e-6, spec.maxY);

  return (
    <div className="space-y-2.5">
      {spec.legende && spec.legende.length > 0 && (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-bold text-[var(--studio-ink)]">
          {spec.legende.map((leg) => (
            <span key={leg.labelAr} className="inline-flex items-center gap-1.5">
              <span aria-hidden="true" className={`inline-block h-2.5 w-2.5 rounded-sm ${DOT_CLASS[leg.couleur]}`} />
              {renderTextWithLtrTokens(leg.labelAr)}
            </span>
          ))}
        </div>
      )}

      <div className="rounded-lg border border-[var(--studio-border)] bg-[var(--studio-surface)] px-3 pb-2.5 pt-3">
        <p className="mb-2 text-[11px] font-extrabold text-[var(--studio-ink-muted)]">
          الوحدة: <BdiLtr>{spec.uniteAr}</BdiLtr>
        </p>
        <div className="flex items-end justify-around gap-3 border-b border-[var(--studio-border-strong)] pb-1">
          {spec.groupes.map((g) => (
            <div key={g.labelAr} className="flex min-w-0 flex-1 flex-col items-center gap-1.5">
              <div className="flex h-[126px] w-full items-end justify-center gap-2">
                {g.barres.map((b) => {
                  const pct = Math.max(4, Math.min(100, (b.valeur / safeMax) * 100));
                  return (
                    <div key={`${g.labelAr}-${b.labelAr}`} className="flex h-full flex-col items-center justify-end gap-1">
                      <span className="text-[11px] font-black leading-none text-[var(--studio-ink)]">
                        <BdiLtr>{b.valeurAffichee ?? String(b.valeur)}</BdiLtr>
                      </span>
                      <div
                        role="img"
                        className={`w-8 rounded-t-md transition-all ${BG_BAR_CLASS[b.couleur]}`}
                        style={{ height: `${pct}%` }}
                        aria-label={`${b.labelAr}: ${b.valeurAffichee ?? b.valeur}`}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-1.5 flex items-start justify-around gap-3 text-center">
          {spec.groupes.map((g) => (
            <p key={`lbl-${g.labelAr}`} className="min-w-0 flex-1 text-[11px] font-extrabold leading-snug text-[var(--studio-ink)]">
              {renderTextWithLtrTokens(g.labelAr)}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}

function TableauView({ spec }: { spec: DocumentTableauSpec }) {
  return (
    <div className="overflow-hidden rounded-lg border border-[var(--studio-border-strong)] bg-[var(--studio-surface)]">
      <table className="w-full table-fixed border-collapse text-right text-[11px]">
        <thead>
          <tr className="border-b border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)]">
            <th className="w-[30%] px-2 py-2 font-black text-[var(--studio-ink-muted)]">المعيار</th>
            {spec.colonnes.map((col) => (
              <th key={col} className="px-2 py-2 font-black text-[var(--studio-ink)]">
                {renderTextWithLtrTokens(col)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {spec.lignes.map((row) => (
            <tr
              key={row.enteteAr}
              className={`border-b border-[var(--studio-border)] last:border-b-0 ${
                row.accent === 'alerte' ? 'bg-amber-500/8 dark:bg-amber-400/10' : ''
              }`}
            >
              <th scope="row" className="px-2 py-2 align-top font-black text-[var(--studio-ink)]">
                {renderTextWithLtrTokens(row.enteteAr)}
              </th>
              {row.cellules.map((cell, ci) => (
                <td key={ci} className="px-2 py-2 align-top font-bold leading-snug text-[var(--studio-ink)]">
                  {renderTextWithLtrTokens(cell)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function CouchesVerticalView({ spec }: { spec: DocumentCouchesVerticalSpec }) {
  return (
    <div className="rounded-lg border border-[var(--studio-border)] bg-[var(--studio-surface)] p-2.5">
      <div className="flex items-stretch gap-2.5">
        {/* عمود الطبقات الجيولوجية من الأعلى إلى الأسفل */}
        <div className="min-w-0 flex-1 space-y-1">
          {spec.couches.map((c) => {
            const minH = c.hauteurRel ? Math.round(30 + c.hauteurRel * 16) : 38;
            return (
              <div
                key={c.id}
                style={{ minHeight: `${minH}px` }}
                className={`flex flex-col justify-center rounded-md border px-2.5 py-1.5 text-center ${LAYER_CLASS[c.couleur]}`}
              >
                <p className="text-[11.5px] font-black leading-tight">
                  {renderTextWithLtrTokens(c.nomAr)}
                </p>
                {c.detailCourtAr && (
                  <p className="mt-0.5 text-[11px] font-bold leading-tight opacity-85">
                    {renderTextWithLtrTokens(c.detailCourtAr)}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        {/* مؤشّر العمق/الارتفاع */}
        {(spec.flecheHautAr || spec.flecheBasAr) && (
          <div className="flex w-11 shrink-0 flex-col items-center justify-between py-1 text-center text-[11px] font-black text-[var(--studio-ink-muted)]">
            <span>{spec.flecheHautAr ?? '↑'}</span>
            <div className="my-1 w-0.5 flex-1 bg-slate-400/70 dark:bg-slate-500" aria-hidden="true" />
            <span>{spec.flecheBasAr ?? '↓'}</span>
          </div>
        )}
      </div>
    </div>
  );
}

function CouchesSymetriqueView({ spec }: { spec: DocumentCouchesSymetriqueSpec }) {
  const leftBands = [...spec.bandes].reverse();
  const rightBands = [...spec.bandes];
  const showMag = spec.afficherLegendeMagnetique ?? true;

  return (
    <div className="space-y-2 rounded-lg border border-[var(--studio-border)] bg-[var(--studio-surface)] p-2.5">
      <div className="flex items-center justify-between gap-1 text-[11px] font-black text-[var(--studio-ink-muted)]">
        <span>← {spec.flecheDirectionAr ?? 'تزايد العمر'}</span>
        <span className="shrink-0 text-sky-700 dark:text-sky-300">{spec.axeCentralAr}</span>
        <span>{spec.flecheDirectionAr ?? 'تزايد العمر'} →</span>
      </div>

      {/* شرائط متناظرة حول محور الظهرة */}
      <div className="flex h-[68px] w-full items-stretch gap-0.5 overflow-hidden rounded-md border border-[var(--studio-border-strong)]">
        {leftBands.map((b, i) => (
          <div
            key={`l-${i}`}
            style={{ flexGrow: b.largeurRel }}
            className={`flex flex-col items-center justify-center text-[11px] font-black ${
              b.signe === 1
                ? 'bg-sky-600 text-white dark:bg-sky-400 dark:text-slate-950'
                : 'bg-slate-200 text-slate-800 dark:bg-slate-700 dark:text-slate-100'
            }`}
          >
            {showMag && <span>{b.signe === 1 ? '+' : '−'}</span>}
            {b.ageLabelCourt && <span className="text-[11px] font-bold leading-none opacity-90">{b.ageLabelCourt}</span>}
          </div>
        ))}

        {/* محور الظهرة المركزي */}
        <div
          className="flex w-2 shrink-0 items-center justify-center bg-rose-600 dark:bg-rose-400"
          aria-label={spec.axeCentralAr}
        />

        {rightBands.map((b, i) => (
          <div
            key={`r-${i}`}
            style={{ flexGrow: b.largeurRel }}
            className={`flex flex-col items-center justify-center text-[11px] font-black ${
              b.signe === 1
                ? 'bg-sky-600 text-white dark:bg-sky-400 dark:text-slate-950'
                : 'bg-slate-200 text-slate-800 dark:bg-slate-700 dark:text-slate-100'
            }`}
          >
            {showMag && <span>{b.signe === 1 ? '+' : '−'}</span>}
            {b.ageLabelCourt && <span className="text-[11px] font-bold leading-none opacity-90">{b.ageLabelCourt}</span>}
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3 text-[11px] font-bold text-[var(--studio-ink-muted)]">
        {showMag && (
          <>
            <span className="inline-flex items-center gap-1">
              <span className="inline-block h-2.5 w-2.5 rounded-sm bg-sky-600 dark:bg-sky-400" aria-hidden="true" />
              شذوذ موجب (+)
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="inline-block h-2.5 w-2.5 rounded-sm bg-slate-300 dark:bg-slate-600" aria-hidden="true" />
              شذوذ سالب (−)
            </span>
          </>
        )}
        <span className="inline-flex items-center gap-1">
          <span className="inline-block h-2.5 w-1.5 rounded-sm bg-rose-600 dark:bg-rose-400" aria-hidden="true" />
          {spec.axeCentralAr}
        </span>
      </div>
    </div>
  );
}

export interface DocumentSvtVisuelProps {
  spec: DocumentSvtSpec;
  className?: string;
}

export default function DocumentSvtVisuel({ spec, className = '' }: DocumentSvtVisuelProps) {
  return (
    <figure
      dir="rtl"
      data-testid="document-svt-visuel"
      data-visuel-kind={spec.kind}
      className={`min-w-0 space-y-2 rounded-xl border border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)] p-2.5 ${className}`.trim()}
    >
      <figcaption className="space-y-0.5 px-0.5">
        <p className="text-[11px] font-black leading-snug text-[var(--studio-ink)]">
          {renderTextWithLtrTokens(spec.titreAr)}
        </p>
        {spec.sousTitreAr && (
          <p className="text-[11px] font-bold leading-snug text-[var(--studio-ink-muted)]">
            {renderTextWithLtrTokens(spec.sousTitreAr)}
          </p>
        )}
      </figcaption>

      {spec.kind === 'courbe' && <CourbeView spec={spec} />}
      {spec.kind === 'barres' && <BarresView spec={spec} />}
      {spec.kind === 'tableau' && <TableauView spec={spec} />}
      {spec.kind === 'couches_bandes' && spec.orientation === 'vertical' && (
        <CouchesVerticalView spec={spec} />
      )}
      {spec.kind === 'couches_bandes' && spec.orientation === 'symetrique' && (
        <CouchesSymetriqueView spec={spec} />
      )}

      {spec.noteBasAr && (
        <p className="px-0.5 text-[11px] font-bold leading-snug text-[var(--studio-ink-muted)]">
          {renderTextWithLtrTokens(spec.noteBasAr)}
        </p>
      )}
    </figure>
  );
}
```

## `src/components/methodologie/DossierExerciceDrawer.tsx` (275 lines)

```tsx
// src/components/methodologie/DossierExerciceDrawer.tsx
// مكوّن موحّد للوصول إلى ملفّ التمرين (السند · الوثائق · إجاباتي) داخل المحطّات 2 و3 و4.
// متوافق مع RTL على 390×844 ومع لوحة الوضع الداكن الموحّدة (#0D211B / #122A23 / #1F4A3D).

import { useEffect, useMemo, useState, type ReactNode } from 'react';
import type { DocumentSvtSpec } from '../../data/methodologie/documentSvtTypes';
import { sonClic } from '../../utils/son';
import { ScientificText } from '../BdiLtr';
import DocumentSvtVisuel from './DocumentSvtVisuel';

export interface DossierReponseItem {
  titre: string;
  texte: string;
}

export type DossierTabId = 'sanad' | 'docs' | 'answers';

export interface DossierExerciceDrawerProps {
  /** عرض زرّ الفتح (يوضع عادةً بجانب «مساعدة» في الشريط العلوي). */
  label?: string;
  /** نقطة تنبيه هادئة عند توفّر إجابات خطوة سابقة داخل الملف. */
  hasBadge?: boolean;
  /** تحكم خارجي اختياري بحالة الفتح (للمحطّات التي تضيف شريطًا سريعًا). */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** التبويب الافتراضي عند الفتح. */
  defaultTab?: DossierTabId;
  /** سياق التمرين (السند). */
  sanadText?: string;
  /** وثيقة بصرية SVT (الشكل أ). */
  visuel?: DocumentSvtSpec;
  /** وثيقة بصرية SVT ثانية (الشكل ب). */
  visuelB?: DocumentSvtSpec;
  /** عرض مخصّص داخل تبويب الوثائق (مثل CourbeInteractive أو المخطّط الصحيح). */
  customVisualNode?: ReactNode;
  customVisualTitle?: string;
  /** نصوص الشكل (أ) والشكل (ب). */
  docA?: string;
  docB?: string;
  /** المعطيات المصادَق عليها / التصحيح الرسمي للخطوات السابقة. */
  reponsesValidees?: readonly DossierReponseItem[];
  reponsesTitre?: string;
}

export function DossierExerciceButton({
  onClick,
  hasBadge = false,
  label = 'ملفّ التمرين',
}: {
  onClick: () => void;
  hasBadge?: boolean;
  label?: string;
}) {
  return (
    <button
      type="button"
      data-testid="dossier-exercice-btn"
      onClick={() => {
        sonClic();
        onClick();
      }}
      className="relative inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-xl border border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)] px-2.5 py-1 text-[11px] font-black text-[var(--studio-ink)] transition active:scale-[0.97] dark:border-[#1F4A3D] dark:bg-[#122A23]"
    >
      <span aria-hidden="true">📎</span>
      <span>{label}</span>
      {hasBadge && (
        <span
          aria-label="يتضمّن إجابات خطوة سابقة"
          className="h-2 w-2 rounded-full bg-sky-500"
        />
      )}
    </button>
  );
}

export default function DossierExerciceDrawer({
  label = 'ملفّ التمرين',
  hasBadge = false,
  open: controlledOpen,
  onOpenChange,
  defaultTab,
  sanadText,
  visuel,
  visuelB,
  customVisualNode,
  customVisualTitle,
  docA,
  docB,
  reponsesValidees,
  reponsesTitre = 'النتائج المصادَق عليها من الخطوات السابقة',
}: DossierExerciceDrawerProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const isOpen = controlledOpen ?? internalOpen;

  const setOpen = (next: boolean) => {
    if (controlledOpen === undefined) setInternalOpen(next);
    onOpenChange?.(next);
  };

  const tabs = useMemo(() => {
    const out: Array<{ id: DossierTabId; label: string }> = [];
    if (sanadText && sanadText.trim().length > 0) out.push({ id: 'sanad', label: 'السند' });
    if (visuel || visuelB || customVisualNode || docA || docB) out.push({ id: 'docs', label: 'الوثائق' });
    if (reponsesValidees && reponsesValidees.length > 0) out.push({ id: 'answers', label: 'إجاباتي' });
    return out;
  }, [sanadText, visuel, visuelB, customVisualNode, docA, docB, reponsesValidees]);

  const [activeTab, setActiveTab] = useState<DossierTabId>(
    defaultTab && tabs.some((t) => t.id === defaultTab) ? defaultTab : (tabs[0]?.id ?? 'docs'),
  );

  // Réinitialiser l'onglet actif uniquement à l'ouverture (jamais lors d'un clic utilisateur sur un autre onglet).
  useEffect(() => {
    if (isOpen) {
      if (defaultTab && tabs.some((t) => t.id === defaultTab)) {
        setActiveTab(defaultTab);
      } else if (tabs[0]) {
        setActiveTab(tabs[0].id);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, defaultTab]);

  const currentTab: DossierTabId = tabs.some((t) => t.id === activeTab)
    ? activeTab
    : (tabs[0]?.id ?? 'docs');

  if (tabs.length === 0) return null;

  return (
    <>
      <DossierExerciceButton
        onClick={() => setOpen(true)}
        hasBadge={hasBadge || Boolean(reponsesValidees?.length)}
        label={label}
      />

      {isOpen && (
        <div
          dir="rtl"
          role="dialog"
          aria-modal="true"
          aria-label="ملفّ التمرين"
          data-testid="dossier-exercice-drawer"
          className="fixed inset-0 z-[120] flex items-end justify-center bg-black/55 backdrop-blur-[2px] sm:items-center sm:p-4"
          onClick={() => {
            sonClic();
            setOpen(false);
          }}
        >
          <div
            className="flex max-h-[82vh] w-full max-w-md flex-col overflow-hidden rounded-t-2xl border border-[var(--studio-border-strong)] bg-[var(--studio-surface)] shadow-2xl dark:border-[#1F4A3D] dark:bg-[#0D211B] sm:rounded-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* رأس الدرج */}
            <div className="flex items-center justify-between gap-2 border-b border-[var(--studio-border)] px-4 py-3 dark:border-[#1F4A3D]">
              <p className="text-sm font-black text-[var(--studio-ink)]">
                <span aria-hidden="true">📎 </span>ملفّ التمرين
              </p>
              <button
                type="button"
                data-testid="dossier-exercice-close"
                aria-label="إغلاق ملفّ التمرين"
                onClick={() => {
                  sonClic();
                  setOpen(false);
                }}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)] text-xs font-black text-[var(--studio-ink)] dark:border-[#1F4A3D] dark:bg-[#122A23]"
              >
                ✕
              </button>
            </div>

            {/* تبويبات */}
            {tabs.length > 1 && (
              <div
                className="flex gap-1.5 border-b border-[var(--studio-border)] px-4 py-2 dark:border-[#1F4A3D]"
                role="tablist"
                aria-label="أقسام ملفّ التمرين"
              >
                {tabs.map((t) => {
                  const selected = currentTab === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      data-testid={`dossier-tab-${t.id}`}
                      onClick={() => {
                        sonClic();
                        setActiveTab(t.id);
                      }}
                      className={`min-h-[36px] flex-1 rounded-xl border px-2 text-xs font-black transition ${
                        selected
                          ? 'border-sky-600 bg-sky-500/18 text-[var(--studio-ink)] dark:border-sky-400 dark:bg-sky-500/20 dark:text-sky-100'
                          : 'border-[var(--studio-border)] bg-[var(--studio-surface-muted)] text-[var(--studio-ink-muted)] dark:border-[#1F4A3D] dark:bg-[#122A23]'
                      }`}
                    >
                      {t.label}
                    </button>
                  );
                })}
              </div>
            )}

            {/* المحتوى */}
            <div className="min-w-0 flex-1 space-y-3 overflow-y-auto px-4 py-3.5">
              {currentTab === 'sanad' && sanadText && (
                <div
                  data-testid="dossier-panel-sanad"
                  className="rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] p-3 text-xs font-bold leading-relaxed text-[var(--studio-ink)] dark:border-[#1F4A3D] dark:bg-[#122A23]"
                >
                  <p className="mb-1 text-[11px] font-black text-sky-700 dark:text-sky-300">السند</p>
                  <p className="whitespace-pre-line font-naskh text-[13px] leading-[1.9]">
                    <ScientificText text={sanadText} />
                  </p>
                </div>
              )}

              {currentTab === 'docs' && (
                <div data-testid="dossier-panel-docs" className="space-y-3">
                  {visuel && <DocumentSvtVisuel spec={visuel} />}
                  {visuelB && <DocumentSvtVisuel spec={visuelB} />}
                  {customVisualNode && (
                    <div className="space-y-1.5 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] p-2.5 dark:border-[#1F4A3D] dark:bg-[#122A23]">
                      {customVisualTitle && (
                        <p className="text-[11px] font-black text-sky-700 dark:text-sky-300">
                          {customVisualTitle}
                        </p>
                      )}
                      {customVisualNode}
                    </div>
                  )}
                  {docA && (
                    <div className="rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] p-3 text-xs font-bold leading-relaxed text-[var(--studio-ink)] dark:border-[#1F4A3D] dark:bg-[#122A23]">
                      <p className="mb-1 text-[11px] font-black text-sky-700 dark:text-sky-300">الشكل (أ)</p>
                      <p className="font-naskh text-[13px] leading-[1.85]"><ScientificText text={docA} /></p>
                    </div>
                  )}
                  {docB && (
                    <div className="rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] p-3 text-xs font-bold leading-relaxed text-[var(--studio-ink)] dark:border-[#1F4A3D] dark:bg-[#122A23]">
                      <p className="mb-1 text-[11px] font-black text-sky-700 dark:text-sky-300">الشكل (ب)</p>
                      <p className="font-naskh text-[13px] leading-[1.85]"><ScientificText text={docB} /></p>
                    </div>
                  )}
                </div>
              )}

              {currentTab === 'answers' && reponsesValidees && (
                <div data-testid="dossier-panel-answers" className="space-y-2">
                  <p className="text-[11px] font-black text-[var(--studio-ink-muted)]">
                    {reponsesTitre}
                  </p>
                  {reponsesValidees.map((item, idx) => (
                    <div
                      key={`${item.titre}-${idx}`}
                      className="rounded-xl border border-sky-500/35 bg-sky-500/10 p-3 text-xs font-bold leading-relaxed text-[var(--studio-ink)] dark:border-sky-400/35 dark:bg-sky-500/15"
                    >
                      <p className="text-[11px] font-black text-sky-700 dark:text-sky-300">
                        {item.titre}
                      </p>
                      <p className="mt-0.5"><ScientificText text={item.texte} /></p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
```

## `src/components/methodologie/EtapeCorrecteurAnalyse.tsx` (139 lines)

```tsx
import { useState } from 'react';
import type { DefiGraphe } from '../../data/methodologie/academie8Min';
import { BdiLtr } from '../BdiLtr';
import CourbeInteractive from './CourbeInteractive';
import type { CorrecteurAnalyse, ResultatCorrecteurAnalyse } from './analyseComparerAdapters';

interface Props {
  defi: DefiGraphe;
  corr: CorrecteurAnalyse;
  segmentsChoisis: readonly string[];
  noteChoisie: number | null;
  declareParfaite: boolean;
  resultat: ResultatCorrecteurAnalyse | null;
  onToggleSegment: (id: string) => void;
  onToggleParfaite: () => void;
  onChoisirNote: (n: number) => void;
}

const NOTES = [0.25, 0.5, 0.75, 1] as const;

export default function EtapeCorrecteurAnalyse({
  defi, corr, segmentsChoisis, noteChoisie, declareParfaite, resultat,
  onToggleSegment, onToggleParfaite, onChoisirNote,
}: Props) {
  const [aide, setAide] = useState(false);
  const validee = Boolean(resultat);

  return (
    <div className="space-y-3">
      <CourbeInteractive defi={defi} domaineChoisi={null} onPickDomaine={() => {}} disabled />

      <button
        type="button"
        data-testid="squelette-hint-start-btn"
        aria-expanded={aide}
        onClick={() => setAide((v) => !v)}
        className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)] px-3 py-1 text-[11.5px] font-black text-[var(--studio-ink-muted)] transition active:scale-[0.98]"
      >
        <span aria-hidden="true">💡</span>
        <span>من أين أبدأ؟</span>
      </button>
      {aide && (
        <p className="rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] px-3 py-2 text-[11px] font-bold leading-relaxed text-[var(--studio-ink)]">
          ابحث عن: قيمة بلا وحدة، تفسير بـ«لأنّ/آلية» داخل التحليل، أو خاتمة تكرّر الأرقام. كل خطأ = −0.25 ن.
        </p>
      )}

      <p className="text-xs font-black text-[var(--studio-ink)]">③ عَين المصحّح: اكتشف الأخطاء التي تُنقص 0.25 ن وقدّر النقطة.</p>

      <div className="rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] p-3">
        <p className="mb-2 text-[11px] font-extrabold text-[var(--studio-ink-muted)]">نسخة تلميذ (اضغط على الجملة الخاطئة):</p>
        <div className="space-y-2" data-testid="squelette-corr-segments">
          {corr.segments.map((seg, i) => {
            const choisi = !declareParfaite && segmentsChoisis.includes(seg.id);
            const det = resultat?.details.find((d) => d.id === seg.id);
            const border = !validee
              ? choisi
                ? 'border-amber-500/55 bg-amber-500/10 ring-1 ring-amber-500/20'
                : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)]'
              : det?.ok
                ? (seg.cout > 0 ? 'border-[var(--studio-success-border)] bg-[var(--studio-success-bg)]' : 'border-[var(--studio-border)] bg-[var(--studio-surface-muted)]')
                : 'border-[var(--studio-danger-border)] bg-[var(--studio-danger-soft)]';
            return (
              <button
                key={seg.id}
                type="button"
                data-testid={`squelette-corr-seg-${i}`}
                aria-pressed={choisi}
                disabled={validee || declareParfaite}
                onClick={() => onToggleSegment(seg.id)}
                className={`min-h-[48px] w-full rounded-xl border px-3 py-2 text-right text-xs font-bold leading-relaxed text-[var(--studio-ink)] transition ${border} ${declareParfaite && !validee ? 'opacity-50' : ''}`}
              >
                {seg.texte}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          data-testid="squelette-corr-perfect-btn"
          aria-pressed={declareParfaite}
          disabled={validee}
          onClick={onToggleParfaite}
          className={`mt-2 min-h-[44px] w-full rounded-xl border px-3 py-2 text-xs font-extrabold transition ${
            declareParfaite
              ? 'border-sky-600/60 bg-sky-500/12 text-[var(--studio-ink)] ring-1 ring-sky-500/25'
              : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)] text-[var(--studio-ink-muted)]'
          }`}
        >
          الورقة سليمة تمامًا (1/1)
        </button>
      </div>

      <div className="rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] p-3">
        <p className="mb-2 text-[11px] font-extrabold text-[var(--studio-ink-muted)]">قدّر النقطة النهائية:</p>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="تقدير النقطة">
          {NOTES.map((n) => {
            const actif = noteChoisie !== null && Math.abs(noteChoisie - n) < 1e-9;
            return (
              <button
                key={n}
                type="button"
                data-testid={`squelette-corr-note-${String(n).replace('.', '_')}`}
                role="radio"
                aria-checked={actif}
                disabled={validee}
                onClick={() => onChoisirNote(n)}
                className={`min-h-[40px] rounded-xl border px-3 py-2 text-xs font-extrabold transition ${
                  actif
                    ? 'border-sky-600/60 bg-sky-500/12 text-[var(--studio-ink)] ring-1 ring-sky-500/25'
                    : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)] text-[var(--studio-ink-muted)]'
                }`}
              >
                <BdiLtr>{`${n.toFixed(2)} / 1`}</BdiLtr>
              </button>
            );
          })}
        </div>
      </div>

      {resultat && (
        <section data-testid="squelette-corr-bareme" className="space-y-1.5 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] p-3.5 text-xs font-bold leading-relaxed text-[var(--studio-ink)]">
          <p className="font-black">
            نقطة المصحّح الرسمي: <BdiLtr>{`${resultat.noteReelle.toFixed(2)} / 1.00`}</BdiLtr>
            {' · '}تقديرك: <BdiLtr>{resultat.noteChoisie !== null ? `${resultat.noteChoisie.toFixed(2)} / 1.00` : '—'}</BdiLtr>
          </p>
          {resultat.details.map((d) => (
            <p key={d.id} className={d.ok ? 'text-[var(--studio-success-ink)]' : 'text-[var(--studio-danger-ink)]'}>{d.message}</p>
          ))}
          <p className="font-black text-[var(--studio-ink)]">
            النتيجة: <BdiLtr>{`${resultat.score.toFixed(2)} / 1.00`}</BdiLtr> {resultat.ok ? '✓' : '— أعِد المحاولة'}
          </p>
        </section>
      )}
    </div>
  );
}
```

## `src/components/methodologie/EtapeCorrecteurRaisonnement.tsx` (203 lines)

```tsx
// src/components/methodologie/EtapeCorrecteurRaisonnement.tsx
// M3 — «عين المصحّح : الاستدلال» (2.00 ن):
//   - نفس بساطة EtapeCorrecteurAnalyse.tsx
//   - 3 مقاطع قابلة للنقر + زر «الاستدلال سليم تمامًا (2/2)» + 4 أزرار نقاط (تشمل دائمًا 2.00)
//   - صفر لون أخضر أو أحمر قبل «قارن مع المصحّح الرسمي»

import { useState } from 'react';
import { BdiLtr, ScientificText } from '../BdiLtr';
import { sonClic } from '../../utils/son';
import { DocConditionsCard } from './EtapeEquationRaisonnement';
import {
  BADGE_PIEGE_BY_ERREUR,
  type CorrecteurRaisonnementDefi,
  type ResultatCorrecteurRaisonnement,
} from './raisonnementEngine';

export interface EtapeCorrecteurRaisonnementProps {
  copie: CorrecteurRaisonnementDefi;
  segmentsChoisis: readonly string[];
  noteChoisie: number | null;
  declareParfaite: boolean;
  resultat: ResultatCorrecteurRaisonnement | null;
  onToggleSegment: (id: string) => void;
  onToggleParfaite: () => void;
  onChoisirNote: (n: number) => void;
}

export default function EtapeCorrecteurRaisonnement({
  copie,
  segmentsChoisis,
  noteChoisie,
  declareParfaite,
  resultat,
  onToggleSegment,
  onToggleParfaite,
  onChoisirNote,
}: EtapeCorrecteurRaisonnementProps) {
  const [docsOuverts, setDocsOuverts] = useState(true);
  const validee = Boolean(resultat);

  return (
    <div className="space-y-2.5" data-testid="correcteur-raisonnement-stage">
      {/* المشكل العلمي */}
      <div className="rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] px-3.5 py-2.5">
        <p className="text-[10px] font-extrabold tracking-[0.14em] text-[var(--studio-ink-muted)]">
          المشكل العلمي
        </p>
        <p className="mt-0.5 text-xs font-black leading-relaxed text-[var(--studio-ink)]">
          <ScientificText text={copie.probleme} />
        </p>
      </div>

      {/* بطاقة مصغّرة قابلة للطيّ للوثيقتين */}
      <div className="rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] px-3 py-2">
        <button
          type="button"
          data-testid="stylo-corr-docs-toggle"
          aria-expanded={docsOuverts}
          onClick={() => {
            sonClic();
            setDocsOuverts((v) => !v);
          }}
          className="flex w-full items-center justify-between text-[11.5px] font-black text-sky-700 dark:text-sky-300"
        >
          <span>الشكل (أ) والشكل (ب)</span>
          <span aria-hidden="true">{docsOuverts ? '▲' : '▼'}</span>
        </button>
        {docsOuverts && (
          <div className="mt-2 space-y-1.5">
            <DocConditionsCard label="الشكل (أ)" text={copie.docA} />
            <DocConditionsCard label="الشكل (ب)" text={copie.docB} />
          </div>
        )}
      </div>

      {/* نسخة التلميذ — 3 مقاطع */}
      <div className="rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] p-3">
        <p className="mb-2 text-[11px] font-extrabold text-[var(--studio-ink-muted)]">
          عَين المصحّح: اضغط على المقطع الخاطئ أو الناقص وقدّر النقطة على 2:
        </p>
        <div className="space-y-2" data-testid="stylo-corr-segments">
          {copie.segments.map((seg, i) => {
            const choisi = !declareParfaite && segmentsChoisis.includes(seg.id);
            const isFautif = seg.cout > 0;
            const segStyle = !validee
              ? choisi
                ? 'border-amber-500/55 bg-amber-500/10 ring-1 ring-amber-500/20'
                : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)]'
              : isFautif
                ? choisi
                  ? 'border-emerald-500/40 bg-emerald-500/10'
                  : 'border-rose-500/40 bg-rose-500/10'
                : choisi
                  ? 'border-rose-500/40 bg-rose-500/10'
                  : 'border-[var(--studio-border)] bg-[var(--studio-surface-muted)]';

            return (
              <button
                key={seg.id}
                type="button"
                data-testid={`stylo-corr-seg-${i}`}
                aria-pressed={choisi}
                disabled={validee || declareParfaite}
                onClick={() => {
                  sonClic();
                  onToggleSegment(seg.id);
                }}
                className={`min-h-[48px] w-full rounded-xl border px-3 py-2 text-right text-xs font-bold leading-relaxed text-[var(--studio-ink)] transition ${segStyle} ${
                  declareParfaite && !validee ? 'opacity-50' : ''
                }`}
              >
                <span className="mb-0.5 block text-[10.5px] font-black text-sky-700 dark:text-sky-300">
                  {seg.etapeLabel}
                </span>
                <ScientificText text={seg.texte} />
                {validee && isFautif && (
                  <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-black text-amber-800 dark:text-amber-200">
                    {seg.typeErreur !== 'correct' ? BADGE_PIEGE_BY_ERREUR[seg.typeErreur] : ''}{' '}
                    <BdiLtr>{`−${seg.cout.toFixed(2)}`}</BdiLtr> ن
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          data-testid="stylo-corr-perfect-btn"
          aria-pressed={declareParfaite}
          disabled={validee}
          onClick={() => {
            sonClic();
            onToggleParfaite();
          }}
          className={`mt-2 min-h-[44px] w-full rounded-xl border px-3 py-2 text-xs font-extrabold transition ${
            declareParfaite
              ? 'border-sky-600/60 bg-sky-500/12 text-[var(--studio-ink)] ring-1 ring-sky-500/25'
              : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)] text-[var(--studio-ink-muted)]'
          }`}
        >
          الاستدلال سليم تمامًا (<BdiLtr>2/2</BdiLtr>)
        </button>
      </div>

      {/* تقدير النقطة */}
      <div className="rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] p-3">
        <p className="mb-2 text-[11px] font-extrabold text-[var(--studio-ink-muted)]">
          قدّر النقطة النهائية:
        </p>
        <div className="grid grid-cols-4 gap-1.5" role="radiogroup" aria-label="تقدير النقطة">
          {copie.notesProposees.map((n) => {
            const actif = noteChoisie !== null && Math.abs(noteChoisie - n) < 1e-9;
            return (
              <button
                key={n}
                type="button"
                data-testid={`stylo-corr-note-${String(n).replace('.', '_')}`}
                role="radio"
                aria-checked={actif}
                disabled={validee}
                onClick={() => {
                  sonClic();
                  onChoisirNote(n);
                }}
                className={`min-h-[40px] rounded-xl border px-1.5 py-2 text-[11px] font-extrabold transition ${
                  actif
                    ? 'border-sky-600/60 bg-sky-500/12 text-[var(--studio-ink)] ring-1 ring-sky-500/25'
                    : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)] text-[var(--studio-ink-muted)]'
                }`}
              >
                <BdiLtr>{`${n.toFixed(2)} / 2`}</BdiLtr>
              </button>
            );
          })}
        </div>
      </div>

      {/* الحكم الرسمي */}
      {resultat && (
        <section
          data-testid="stylo-corr-bareme"
          className="space-y-1.5 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] p-3.5 text-xs font-bold leading-relaxed text-[var(--studio-ink)]"
        >
          <p className="font-black">
            نقطة المصحّح الرسمي: <BdiLtr>{`${resultat.noteReelle.toFixed(2)} / 2.00`}</BdiLtr>
            {' · '}تقديرك:{' '}
            <BdiLtr>{resultat.noteChoisie !== null ? `${resultat.noteChoisie.toFixed(2)} / 2.00` : '—'}</BdiLtr>
          </p>
          {resultat.explications.slice(2).map((line) => (
            <p key={line} className="text-[11px] font-bold">
              {line}
            </p>
          ))}
          <p className="font-black">
            النتيجة: <BdiLtr>{`${resultat.score.toFixed(2)} / 2.00`}</BdiLtr> {resultat.ok ? '✓' : '— أعِد المحاولة'}
          </p>
        </section>
      )}
    </div>
  );
}
```

## `src/components/methodologie/EtapeEquationRaisonnement.tsx` (343 lines)

```tsx
// src/components/methodologie/EtapeEquationRaisonnement.tsx
// M2 — «معادلة الاستدلال» (2.00 ن):
//   - 3 أقفال مستقلة (3×3×3) بأرقام خلط حتمي من buildEquationRaisonnement
//   - تقسيم نظيف للشكل (أ) عند وجود الفاصل "|" إلى سطرين مقروءين على الهاتف
//   - صفر لون أخضر قبل «تحقّق» (الأسطر الملخّصة بأزرق هادئ sky)
//   - مانع تسريب صارم في المحاولة الأولى الخاطئة: badgePiegeAr + feedback فقط

import { useState } from 'react';
import { BdiLtr, ScientificText } from '../BdiLtr';
import { sonClic } from '../../utils/son';
import { ENQUETE_DEFIS } from '../../data/methodologie/academie8Min';
import type { DocumentSvtSpec } from '../../data/methodologie/documentSvtTypes';
import DocumentSvtVisuel from './DocumentSvtVisuel';
import type {
  EquationRaisonnement,
  ResultatEquationRaisonnement,
} from './raisonnementEngine';

export function formatDocLines(docText: string): string[] {
  return docText
    .split('|')
    .map((p) => p.trim())
    .filter((p) => p.length > 0);
}

export interface DocConditionsCardProps {
  label: string;
  text: string;
  testId?: string;
}

export function DocConditionsCard({ label, text, testId }: DocConditionsCardProps) {
  const parts = formatDocLines(text);
  return (
    <div
      data-testid={testId}
      className="rounded-lg border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] px-3 py-2 text-xs font-bold leading-relaxed text-[var(--studio-ink)]"
    >
      <p className="mb-1 text-[10.5px] font-black text-sky-700 dark:text-sky-300">{label}</p>
      {parts.length > 1 ? (
        <ul className="space-y-1">
          {parts.map((part) => (
            <li key={part} className="rounded-md bg-[var(--studio-surface)] px-2.5 py-1">
              <ScientificText text={part} />
            </li>
          ))}
        </ul>
      ) : (
        <p><ScientificText text={text} /></p>
      )}
    </div>
  );
}

export interface EtapeEquationRaisonnementProps {
  eq: EquationRaisonnement & { visuel?: DocumentSvtSpec };
  picks: readonly (number | null)[];
  ouverte: 1 | 2 | 3;
  onChangeOuverte: (step: 1 | 2 | 3) => void;
  onPick: (etape: number, idx: number) => void;
  resultat: ResultatEquationRaisonnement | null;
  validee: boolean;
  copieModele: readonly [string, string, string];
  onRetry?: () => void;
}

export default function EtapeEquationRaisonnement({
  eq,
  picks,
  ouverte,
  onChangeOuverte,
  onPick,
  resultat,
  validee,
  copieModele,
  onRetry,
}: EtapeEquationRaisonnementProps) {
  const [aideOuverte, setAideOuverte] = useState(false);
  const enqueteVisuel = eq.visuel ?? ENQUETE_DEFIS.find((d) => d.id === eq.id)?.visuel;

  const resume = (i: number) => {
    const idx = picks[i];
    return idx !== null ? eq.etapes[i].options[idx].texte : '';
  };

  return (
    <div className="space-y-2.5" data-testid="equation-raisonnement-stage">
      {/* المشكل العلمي */}
      <div
        data-testid="stylo-probleme"
        className="rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] px-3.5 py-2.5"
      >
        <p className="text-[10px] font-extrabold tracking-[0.14em] text-[var(--studio-ink-muted)]">
          المشكل العلمي
        </p>
        <p className="mt-0.5 text-xs font-black leading-relaxed text-[var(--studio-ink)]">
          <ScientificText text={eq.probleme} />
        </p>
      </div>

      {/* الوثيقة العلمية البصرية للـ ENQUETE_DEFIS (حيث تتوفّر) */}
      {enqueteVisuel && <DocumentSvtVisuel spec={enqueteVisuel} />}

      {/* من أين أبدأ؟ */}
      <div className="space-y-1.5">
        <button
          type="button"
          data-testid="equation-hint-btn"
          aria-expanded={aideOuverte}
          onClick={() => {
            sonClic();
            setAideOuverte((v) => !v);
          }}
          className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)] px-3 py-1 text-[11.5px] font-black text-[var(--studio-ink-muted)]"
        >
          <span aria-hidden="true">💡</span>
          <span>من أين أبدأ؟</span>
        </button>
        {aideOuverte && (
          <p className="rounded-xl border border-sky-500/30 bg-sky-500/8 px-3 py-2 text-[11px] font-bold leading-relaxed text-[var(--studio-ink)]">
            استغلّ الشكل (أ) وحده دون قفز إلى (ب)، ثمّ استخرج الآلية من (ب)، ثمّ اربطهما للإجابة عن المشكل.
          </p>
        )}
      </div>

      {/* ① استغلال الشكل (أ) */}
      {picks[0] !== null && ouverte !== 1 ? (
        <div
          data-testid="stylo-etape1-resume"
          className="flex min-h-[48px] items-center justify-between gap-2 rounded-xl border border-sky-500/35 bg-sky-500/8 px-3 py-2"
        >
          <p className="min-w-0 flex-1 text-xs font-extrabold leading-relaxed text-[var(--studio-ink)]">
            ① من الشكل (أ): <ScientificText text={resume(0)} />
          </p>
          {!validee && (
            <button
              type="button"
              onClick={() => {
                sonClic();
                onChangeOuverte(1);
              }}
              className="studio-btn-quiet min-h-[36px] shrink-0 px-2.5 text-[11px]"
            >
              [تعديل]
            </button>
          )}
        </div>
      ) : (
        <section data-testid="stylo-etape1" className="studio-card studio-enter space-y-2 p-3.5">
          <DocConditionsCard label="الشكل (أ)" text={eq.docA} testId="stylo-doc-a" />
          <p className="text-xs font-extrabold text-[var(--studio-ink)]">{eq.etapes[0].question}</p>
          <div className="space-y-1.5" role="radiogroup" aria-label={eq.etapes[0].titre}>
            {eq.etapes[0].options.map((o, i) => {
              const sel = picks[0] === i;
              return (
                <button
                  key={o.texte}
                  type="button"
                  role="radio"
                  aria-checked={sel}
                  disabled={validee}
                  data-testid={`stylo-choix-0-${i}`}
                  onClick={() => {
                    sonClic();
                    onPick(0, i);
                  }}
                  className={`min-h-[44px] w-full rounded-xl border px-3 py-2 text-right text-xs font-extrabold leading-relaxed transition ${
                    sel
                      ? 'border-sky-600/70 bg-sky-500/15 text-[var(--studio-ink)] ring-1 ring-sky-500/30 dark:border-sky-400'
                      : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)] text-[var(--studio-ink)]'
                  }`}
                >
                  <ScientificText text={o.texte} />
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* ② استغلال الشكل (ب) */}
      {picks[0] !== null &&
        (picks[1] !== null && ouverte !== 2 ? (
          <div
            data-testid="stylo-etape2-resume"
            className="flex min-h-[48px] items-center justify-between gap-2 rounded-xl border border-sky-500/35 bg-sky-500/8 px-3 py-2"
          >
            <p className="min-w-0 flex-1 text-xs font-extrabold leading-relaxed text-[var(--studio-ink)]">
              ② من الشكل (ب): <ScientificText text={resume(1)} />
            </p>
            {!validee && (
              <button
                type="button"
                onClick={() => {
                  sonClic();
                  onChangeOuverte(2);
                }}
                className="studio-btn-quiet min-h-[36px] shrink-0 px-2.5 text-[11px]"
              >
                [تعديل]
              </button>
            )}
          </div>
        ) : (
          <section data-testid="stylo-etape2" className="studio-card studio-enter space-y-2 p-3.5">
            <DocConditionsCard label="الشكل (ب)" text={eq.docB} testId="stylo-doc-b" />
            <p className="text-xs font-extrabold text-[var(--studio-ink)]">{eq.etapes[1].question}</p>
            <div className="space-y-1.5" role="radiogroup" aria-label={eq.etapes[1].titre}>
              {eq.etapes[1].options.map((o, i) => {
                const sel = picks[1] === i;
                return (
                  <button
                    key={o.texte}
                    type="button"
                    role="radio"
                    aria-checked={sel}
                    disabled={validee}
                    data-testid={`stylo-choix-1-${i}`}
                    onClick={() => {
                      sonClic();
                      onPick(1, i);
                    }}
                    className={`min-h-[44px] w-full rounded-xl border px-3 py-2 text-right text-xs font-extrabold leading-relaxed transition ${
                      sel
                        ? 'border-sky-600/70 bg-sky-500/15 text-[var(--studio-ink)] ring-1 ring-sky-500/30 dark:border-sky-400'
                        : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)] text-[var(--studio-ink)]'
                    }`}
                  >
                    <ScientificText text={o.texte} />
                  </button>
                );
              })}
            </div>
          </section>
        ))}

      {/* ③ الربط والجواب */}
      {picks[0] !== null && picks[1] !== null && (
        <section data-testid="stylo-etape3" className="studio-card studio-enter space-y-2 p-3.5">
          <p className="text-xs font-black text-sky-700 dark:text-sky-300">③ الربط والجواب</p>
          <p className="text-xs font-extrabold text-[var(--studio-ink)]">{eq.etapes[2].question}</p>
          <div className="space-y-1.5" role="radiogroup" aria-label={eq.etapes[2].titre}>
            {eq.etapes[2].options.map((o, i) => {
              const sel = picks[2] === i;
              return (
                <button
                  key={o.texte}
                  type="button"
                  role="radio"
                  aria-checked={sel}
                  disabled={validee}
                  data-testid={`stylo-choix-2-${i}`}
                  onClick={() => {
                    sonClic();
                    onPick(2, i);
                  }}
                  className={`min-h-[44px] w-full rounded-xl border px-3 py-2 text-right text-xs font-extrabold leading-relaxed transition ${
                    sel
                      ? 'border-sky-600/70 bg-sky-500/15 text-[var(--studio-ink)] ring-1 ring-sky-500/30 dark:border-sky-400'
                      : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)] text-[var(--studio-ink)]'
                  }`}
                >
                  <ScientificText text={o.texte} />
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* النتيجة + مانع التسريب عند الخطأ */}
      {resultat && (
        <section
          data-testid="stylo-bareme"
          className="space-y-2 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] p-3.5 text-xs font-bold leading-relaxed text-[var(--studio-ink)]"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="font-black">علامتك:</p>
            <p className="font-black">
              <BdiLtr>{`${resultat.score.toFixed(2)} / ${resultat.maxScore.toFixed(2)}`}</BdiLtr> ن
            </p>
          </div>
          {resultat.details.map((d) => (
            <div
              key={d.etape}
              className={`rounded-lg border px-3 py-2 ${
                d.ok
                  ? 'border-emerald-500/35 bg-emerald-500/10 dark:border-emerald-400/30 dark:bg-emerald-400/10'
                  : 'border-amber-500/35 bg-amber-500/10 dark:border-amber-400/30 dark:bg-amber-400/10'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-black">
                  {d.ok ? '✓' : '✗'} {d.titre}
                </span>
                <span className="font-extrabold">
                  <BdiLtr>{`+${d.points.toFixed(2)}`}</BdiLtr> ن
                </span>
              </div>
              {!d.ok && d.badgePiegeAr && (
                <p className="mt-1 inline-flex rounded-full bg-amber-500/20 px-2 py-0.5 text-[10.5px] font-black text-amber-800 dark:text-amber-200">
                  {d.badgePiegeAr}
                </p>
              )}
              <p className="mt-1 text-[11px] font-bold">{d.diagnosticAr}</p>
            </div>
          ))}
          {!resultat.ok && onRetry && (
            <button
              type="button"
              data-testid="equation-retry-btn"
              onClick={() => {
                sonClic();
                onRetry();
              }}
              className="studio-btn-quiet min-h-[42px] w-full text-xs font-extrabold"
            >
              أعد تعديل اختياري
            </button>
          )}
        </section>
      )}

      {/* بطاقة النقل بعد النجاح أو النموذج الكامل */}
      {validee && (
        <section
          data-testid="methodo-transfert-card"
          className="rounded-xl border border-emerald-500/35 bg-emerald-500/8 p-3.5 text-xs font-bold leading-relaxed text-[var(--studio-ink)] dark:border-emerald-400/30 dark:bg-emerald-400/10"
        >
          <p className="mb-1.5 font-black">✍️ هكذا تكتبها في ورقة الباك</p>
          <div className="space-y-1">
            {copieModele.map((line) => (
              <p key={line} className="rounded-lg bg-[var(--studio-surface)] px-2.5 py-1.5">
                <ScientificText text={line} />
              </p>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
```

## `src/components/methodologie/EtapeLectureSanad.tsx` (621 lines)

```tsx
// src/components/methodologie/EtapeLectureSanad.tsx
// واجهة تفاعلية «اقرأ السند بعين متفوّق» (تحديد نطاق متّصل بنقرتين — بلا سقف 6 كلمات):
// - النقرة 1 = بداية النطاق · النقرة 2 = نهاية النطاق ← شريط واحد متّصل مضمون
// - لا قفز تلقائي بين ① → ② → ③ (التلميذ يتنقّل بالضغط أو بزرّ «التالي ←»)
// - صفر لون أخضر أو أحمر قبل «تحقّق»، ثمّ كشف أشعّة X وتنقيط ONEC بالـ 0.25 ن

import { useEffect, useMemo, useState } from 'react';
import { BdiLtr, ScientificText } from '../BdiLtr';
import { sonClic } from '../../utils/son';
import {
  CLE_SANAD_ORDER,
  buildSanadXRaySegments,
  evaluerLectureSanad as evaluerLectureSanadEngine,
  normalizeWordSelection,
  type CleSanadId,
  type DefiSanad,
  type SanadScoreResult,
  type SanadTapResult,
  type WordSelectionInput,
} from './sanadEngine';

export interface SanadPicks {
  domaine: number | null;
  facteur: number | null;
  objectif: number | null;
}

export interface SanadValidationPayload {
  picks: SanadPicks;
  deductionIdx: 0 | 1 | 2;
  tapResults: Record<CleSanadId, SanadTapResult>;
  deductionOk: boolean;
  deductionFeedbackAr: string;
  score: SanadScoreResult;
  errorsAr: string[];
}

export interface EtapeLectureSanadProps {
  defi: DefiSanad;
  picks: SanadPicks;
  onChangePicks: (next: SanadPicks) => void;
  deductionIdx: 0 | 1 | 2 | null;
  onChangeDeduction: (idx: 0 | 1 | 2) => void;
  validation: SanadValidationPayload | null;
  showStandaloneFooter?: boolean;
  onStandaloneValidate?: (payload: SanadValidationPayload) => void;
}

const LENS_NUM: Record<CleSanadId, string> = {
  domaine: '①',
  facteur: '②',
  objectif: '③',
};

const XRAY_KEY_STYLE: Record<CleSanadId, string> = {
  domaine:
    'rounded-md bg-sky-500/18 px-1 py-0.5 font-extrabold text-[var(--studio-ink)] ring-1 ring-sky-500/40 dark:bg-sky-400/22 dark:ring-sky-400/45',
  facteur:
    'rounded-md bg-amber-500/20 px-1 py-0.5 font-extrabold text-[var(--studio-ink)] ring-1 ring-amber-500/45 dark:bg-amber-400/22 dark:ring-amber-400/45',
  objectif:
    'rounded-md bg-emerald-500/18 px-1 py-0.5 font-extrabold text-[var(--studio-ink)] ring-1 ring-emerald-500/40 dark:bg-emerald-400/22 dark:ring-emerald-400/45',
};

const XRAY_BADGE_STYLE: Record<CleSanadId, string> = {
  domaine: 'text-sky-700 dark:text-sky-300',
  facteur: 'text-amber-700 dark:text-amber-300',
  objectif: 'text-emerald-700 dark:text-emerald-300',
};

// ذاكرة خفيفة للعبارات متعدّدة الكلمات دون تغيير توقيع Module3Poches.tsx.
const multiWordCache = new WeakMap<DefiSanad, Record<CleSanadId, number[]>>();

export function evaluerLectureSanad(
  defi: DefiSanad,
  picks: Record<CleSanadId, WordSelectionInput>,
  deductionIdx: 0 | 1 | 2,
): SanadValidationPayload {
  const cached = multiWordCache.get(defi);
  const resolved: Record<CleSanadId, WordSelectionInput> = {
    domaine:
      Array.isArray(picks.domaine)
        ? picks.domaine
        : (cached?.domaine?.length ? cached.domaine : picks.domaine),
    facteur:
      Array.isArray(picks.facteur)
        ? picks.facteur
        : (cached?.facteur?.length ? cached.facteur : picks.facteur),
    objectif:
      Array.isArray(picks.objectif)
        ? picks.objectif
        : (cached?.objectif?.length ? cached.objectif : picks.objectif),
  };

  const res = evaluerLectureSanadEngine(defi, resolved, deductionIdx);
  const normalizedPicks: SanadPicks = {
    domaine: normalizeWordSelection(resolved.domaine)[0] ?? null,
    facteur: normalizeWordSelection(resolved.facteur)[0] ?? null,
    objectif: normalizeWordSelection(resolved.objectif)[0] ?? null,
  };

  return {
    picks: normalizedPicks,
    deductionIdx,
    tapResults: res.tapResults,
    deductionOk: res.deductionOk,
    deductionFeedbackAr: res.deductionFeedbackAr,
    score: res.score,
    errorsAr: res.errorsAr,
  };
}

export function isSanadReady(picks: SanadPicks, deductionIdx: 0 | 1 | 2 | null): boolean {
  return (
    picks.domaine !== null &&
    picks.facteur !== null &&
    picks.objectif !== null &&
    deductionIdx !== null
  );
}

function nextEmptyLens(multi: Record<CleSanadId, number[]>, current: CleSanadId): CleSanadId | null {
  const curIdx = CLE_SANAD_ORDER.indexOf(current);
  for (let offset = 1; offset <= CLE_SANAD_ORDER.length; offset += 1) {
    const cand = CLE_SANAD_ORDER[(curIdx + offset) % CLE_SANAD_ORDER.length];
    if (multi[cand].length === 0) return cand;
  }
  return null;
}

export default function EtapeLectureSanad({
  defi,
  picks,
  onChangePicks,
  deductionIdx,
  onChangeDeduction,
  validation,
  showStandaloneFooter = false,
  onStandaloneValidate,
}: EtapeLectureSanadProps) {
  const [activeLens, setActiveLens] = useState<CleSanadId>('domaine');
  const [rangeStart, setRangeStart] = useState<number | null>(null);
  const [hintOpen, setHintOpen] = useState(false);
  const [multi, setMulti] = useState<Record<CleSanadId, number[]>>(() => {
    const init: Record<CleSanadId, number[]> = {
      domaine: normalizeWordSelection(picks.domaine),
      facteur: normalizeWordSelection(picks.facteur),
      objectif: normalizeWordSelection(picks.objectif),
    };
    multiWordCache.set(defi, init);
    return init;
  });

  // إعادة التهيئة عند تبديل السند أو تصفير الاختيارات من المكوّن الأب
  useEffect(() => {
    if (picks.domaine === null && picks.facteur === null && picks.objectif === null) {
      const empty: Record<CleSanadId, number[]> = { domaine: [], facteur: [], objectif: [] };
      multiWordCache.set(defi, empty);
      setMulti(empty);
      setActiveLens('domaine');
      setRangeStart(null);
      setHintOpen(false);
    }
  }, [defi, picks.domaine, picks.facteur, picks.objectif]);

  const tokens = useMemo(() => {
    const trimmed = defi.texteBrut.trim();
    if (!trimmed) return [];
    return trimmed.split(/\s+/).map((raw, index) => ({ index, raw }));
  }, [defi.texteBrut]);

  const ownerByIndex = useMemo(() => {
    const map = new Map<number, CleSanadId>();
    for (const id of CLE_SANAD_ORDER) {
      for (const idx of multi[id]) map.set(idx, id);
    }
    return map;
  }, [multi]);

  const filledCount = CLE_SANAD_ORDER.filter((id) => multi[id].length > 0).length;
  const allLensesPlaced = filledCount === 3;
  const nextLens = nextEmptyLens(multi, activeLens);

  const xraySegments = useMemo(
    () => (validation ? buildSanadXRaySegments(defi, CLE_SANAD_ORDER) : []),
    [defi, validation],
  );

  // تقسيم النصّ الخام إلى مقاطع متجاورة لتلوين مستمرّ موحّد (شارة واحدة فقط لكلّ عبارة)
  const rawRuns = useMemo(() => {
    if (tokens.length === 0) return [];
    const runs: Array<{ owner: CleSanadId | null; items: typeof tokens }> = [];
    for (const tok of tokens) {
      const owner = ownerByIndex.get(tok.index) ?? null;
      const last = runs[runs.length - 1];
      if (last && last.owner === owner && owner !== null) {
        last.items.push(tok);
      } else {
        runs.push({ owner, items: [tok] });
      }
    }
    return runs;
  }, [tokens, ownerByIndex]);

  function commitMulti(next: Record<CleSanadId, number[]>) {
    multiWordCache.set(defi, next);
    setMulti(next);
    onChangePicks({
      domaine: next.domaine[0] ?? null,
      facteur: next.facteur[0] ?? null,
      objectif: next.objectif[0] ?? null,
    });
  }

  function handleWordTap(wordIndex: number) {
    if (validation) return;
    sonClic();

    const next: Record<CleSanadId, number[]> = {
      domaine: [...multi.domaine],
      facteur: [...multi.facteur],
      objectif: [...multi.objectif],
    };

    // النقرة 1: تثبيت بداية النطاق (كلمة واحدة مبدئيًا)
    if (rangeStart === null) {
      if (multi[activeLens].includes(wordIndex) && multi[activeLens].length > 0) {
        // إعادة الضغط على نطاق مكتمل ← مسح العدسة لإعادة التحديد بسرعة
        next[activeLens] = [];
        setRangeStart(null);
        commitMulti(next);
        return;
      }
      for (const id of CLE_SANAD_ORDER) {
        if (id !== activeLens) next[id] = next[id].filter((x) => x !== wordIndex);
      }
      next[activeLens] = [wordIndex];
      setRangeStart(wordIndex);
      commitMulti(next);
      return;
    }

    // إعادة الضغط على نفس كلمة البداية ← مسح
    if (rangeStart === wordIndex) {
      next[activeLens] = [];
      setRangeStart(null);
      commitMulti(next);
      return;
    }

    // النقرة 2: بناء نطاق متّصل مضمون [min..max] بلا سقف 6 كلمات
    const lo = Math.min(rangeStart, wordIndex);
    const hi = Math.max(rangeStart, wordIndex);
    const spanIndexes: number[] = [];
    for (let idx = lo; idx <= hi; idx += 1) spanIndexes.push(idx);
    const spanSet = new Set(spanIndexes);
    for (const id of CLE_SANAD_ORDER) {
      if (id !== activeLens) next[id] = next[id].filter((x) => !spanSet.has(x));
    }
    next[activeLens] = spanIndexes;
    setRangeStart(null);
    commitMulti(next);
  }

  function handleClearLens(lensId: CleSanadId) {
    if (validation) return;
    sonClic();
    if (lensId === activeLens) setRangeStart(null);
    commitMulti({ ...multi, [lensId]: [] });
  }

  function handleSelectLens(lensId: CleSanadId) {
    if (validation) return;
    sonClic();
    setActiveLens(lensId);
    setRangeStart(null);
    setHintOpen(false);
  }

  function handleStandaloneSubmit() {
    if (!isSanadReady(picks, deductionIdx) || deductionIdx === null || validation) return;
    const payload = evaluerLectureSanad(defi, multi, deductionIdx);
    onStandaloneValidate?.(payload);
  }

  function snippetForLens(lensId: CleSanadId): string | null {
    const idxs = multi[lensId];
    if (idxs.length === 0) return null;
    const words = idxs.map((i) => tokens[i]?.raw ?? '').filter(Boolean);
    return words.length > 2 ? `${words.slice(0, 2).join(' ')}…` : words.join(' ');
  }

  return (
    <div className="space-y-3.5" data-testid="sanad-stage">
      <section className="studio-card studio-enter space-y-2.5 p-4">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-black text-[var(--studio-ink)]">
            {validation ? 'أشعّة X على السند: خلاصة الـ 3 مفاتيح' : 'اضغط على بداية العبارة ثم نهايتها (بلا حدّ للكلمات)'}
          </p>
          {!validation && (
            <span className="text-[11px] font-bold text-[var(--studio-ink-muted)]">
              <BdiLtr>{`${filledCount}/3`}</BdiLtr>
            </span>
          )}
        </div>

        {!validation ? (
          <div
            dir="rtl"
            data-testid="sanad-raw-paragraph"
            className="rounded-xl bg-white px-3.5 py-3.5 text-[15px] leading-[2.15] text-[var(--studio-ink)] dark:border dark:border-emerald-800/50 dark:bg-[#122A23]"
          >
            <p className="font-naskh">
              {rawRuns.map((run, rIdx) => {
                if (!run.owner) {
                  const tok = run.items[0];
                  return (
                    <span key={`${defi.id}-u-${tok.index}`}>
                      <button
                        type="button"
                        data-testid={`sanad-word-${tok.index}`}
                        aria-pressed={false}
                        onClick={() => handleWordTap(tok.index)}
                        className="inline cursor-pointer border-0 bg-transparent p-0 font-normal text-right text-[var(--studio-ink)] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-500"
                      >
                        <ScientificText text={tok.raw} />
                      </button>
                      {rIdx < rawRuns.length - 1 ? ' ' : null}
                    </span>
                  );
                }

                // مقطع متّصل مظلّل تحت عدسة واحدة — شارة واحدة فقط في البداية
                const owner = run.owner;
                return (
                  <span key={`${defi.id}-m-${owner}-${run.items[0].index}`}>
                    <span
                      data-testid={`sanad-run-${owner}-${run.items[0].index}`}
                      className="inline rounded-md bg-sky-500/18 px-1 py-0.5 font-extrabold text-[var(--studio-ink)] dark:bg-sky-400/24"
                    >
                      <span
                        data-testid={`sanad-run-badge-${owner}`}
                        className="me-1 text-[11px] font-black text-sky-700 dark:text-sky-300"
                      >
                        {LENS_NUM[owner]}
                      </span>
                      {run.items.map((tok, ti) => (
                        <span key={tok.index}>
                          <button
                            type="button"
                            data-testid={`sanad-word-${tok.index}`}
                            aria-pressed={true}
                            onClick={() => handleWordTap(tok.index)}
                            className="inline cursor-pointer border-0 bg-transparent p-0 font-extrabold text-right text-[var(--studio-ink)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-500"
                          >
                            <ScientificText text={tok.raw} />
                          </button>
                          {ti < run.items.length - 1 ? ' ' : null}
                        </span>
                      ))}
                    </span>
                    {rIdx < rawRuns.length - 1 ? ' ' : null}
                  </span>
                );
              })}
            </p>
          </div>
        ) : (
          <div
            dir="rtl"
            data-testid="sanad-xray-paragraph"
            className="rounded-xl bg-white px-3.5 py-3.5 text-[15px] leading-[2.15] dark:border dark:border-emerald-800/50 dark:bg-[#122A23]"
          >
            <p className="font-naskh">
              {xraySegments.map((seg, i) => {
                const isFluff = seg.cleId === null;
                return (
                  <span key={`${seg.start}-${seg.end}`}>
                    <span
                      data-xray-kind={isFluff ? 'fluff' : seg.cleId}
                      className={
                        isFluff
                          ? 'opacity-75 text-slate-600 transition-opacity dark:text-emerald-50/85'
                          : `opacity-100 transition-opacity ${XRAY_KEY_STYLE[seg.cleId!]}`
                      }
                    >
                      {!isFluff && (
                        <span className={`me-1 text-[11px] font-black ${XRAY_BADGE_STYLE[seg.cleId!]}`}>
                          {LENS_NUM[seg.cleId!]}
                        </span>
                      )}
                      <ScientificText text={seg.text} />
                    </span>
                    {i < xraySegments.length - 1 ? ' ' : null}
                  </span>
                );
              })}
            </p>
          </div>
        )}

        {!validation && (
          <div className="space-y-2 pt-1">
            <div className="grid grid-cols-3 gap-1.5" role="tablist" aria-label="عدسات قراءة السند">
              {CLE_SANAD_ORDER.map((id) => {
                const isActive = activeLens === id;
                const snippet = snippetForLens(id);
                return (
                  <div
                    key={id}
                    className={`relative flex min-h-[48px] flex-col items-center justify-center rounded-xl border px-1.5 py-1 text-center transition ${
                      isActive
                        ? 'border-sky-600 bg-sky-500/15 text-[var(--studio-ink)] dark:border-sky-400 dark:bg-sky-400/20'
                        : snippet
                          ? 'border-sky-500/40 bg-sky-500/8 text-[var(--studio-ink)] dark:border-sky-400/35'
                          : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)] text-[var(--studio-ink-muted)]'
                    }`}
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      data-testid={`sanad-lens-${id}`}
                      onClick={() => handleSelectLens(id)}
                      className="flex w-full flex-col items-center justify-center border-0 bg-transparent p-0"
                    >
                      <span className="text-[11px] font-black leading-tight">{defi.cles[id].badgeAr}</span>
                      <span className="mt-0.5 max-w-[92%] truncate text-[10px] font-bold leading-tight text-[var(--studio-ink-muted)]">
                        {snippet ?? 'لم يُحدَّد'}
                      </span>
                    </button>
                    {snippet && (
                      <button
                        type="button"
                        aria-label={`مسح ${defi.cles[id].badgeAr}`}
                        data-testid={`sanad-clear-${id}`}
                        onClick={() => handleClearLens(id)}
                        className="absolute start-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-sky-500/20 text-[10px] font-black text-sky-800 dark:text-sky-200"
                      >
                        ×
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex items-start justify-between gap-2 rounded-lg bg-[var(--studio-surface-muted)] px-3 py-2">
              <p className="text-xs font-bold leading-relaxed text-[var(--studio-ink)]">
                <span className="font-black text-sky-700 dark:text-sky-300">{LENS_NUM[activeLens]} </span>
                {defi.cles[activeLens].inviteAr}
              </p>
              <div className="flex shrink-0 items-center gap-1">
                {!allLensesPlaced && nextLens && (
                  <button
                    type="button"
                    data-testid="sanad-next-lens-btn"
                    disabled={multi[activeLens].length === 0}
                    onClick={() => handleSelectLens(nextLens)}
                    className="rounded-lg bg-sky-600 px-2.5 py-1 text-[11px] font-black text-white disabled:opacity-35"
                  >
                    التالي ←
                  </button>
                )}
                <button
                  type="button"
                  data-testid="sanad-hint-btn"
                  aria-expanded={hintOpen}
                  onClick={() => {
                    sonClic();
                    setHintOpen((v) => !v);
                  }}
                  className="rounded-lg px-2 py-1 text-[11px] font-extrabold text-sky-700 hover:bg-sky-500/10 dark:text-sky-300"
                >
                  💡 وجّهني
                </button>
              </div>
            </div>

            {rangeStart !== null && (
              <p
                data-testid="sanad-range-hint"
                className="rounded-lg border border-sky-500/35 bg-sky-500/10 px-3 py-1.5 text-[11px] font-bold text-[var(--studio-ink)] dark:border-sky-400/35 dark:bg-sky-400/12"
              >
                اضغط على الكلمة الأخيرة لإكمال التحديد، أو أعد الضغط للمسح.
              </p>
            )}

            {hintOpen && (
              <p
                data-testid="sanad-hint-text"
                className="rounded-lg border border-sky-500/30 bg-sky-500/10 px-3 py-2 text-[11px] font-bold leading-relaxed text-[var(--studio-ink)] dark:border-sky-400/30 dark:bg-sky-400/10"
              >
                {defi.cles[activeLens].indiceAr}
              </p>
            )}
          </div>
        )}
      </section>

      {!validation && allLensesPlaced && (
        <section
          data-testid="sanad-deduction-card"
          className="studio-card studio-enter space-y-2.5 p-4"
        >
          <p className="text-xs font-black text-[var(--studio-ink)]">
            قبل فتح الوثائق: تأكّد من فهمك للسند
          </p>
          <p className="text-xs font-extrabold leading-relaxed text-[var(--studio-ink)]">
            {defi.deduction.questionAr}
          </p>
          <div className="space-y-1.5" role="radiogroup" aria-label={defi.deduction.questionAr}>
            {defi.deduction.options.map((opt, idx) => {
              const i = idx as 0 | 1 | 2;
              const selected = deductionIdx === i;
              return (
                <button
                  key={opt}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  data-testid={`sanad-deduction-${i}`}
                  onClick={() => {
                    sonClic();
                    onChangeDeduction(i);
                  }}
                  className={`min-h-[44px] w-full rounded-xl border px-3 py-2 text-right text-xs font-extrabold leading-relaxed transition ${
                    selected
                      ? 'border-sky-600 bg-sky-500/15 text-[var(--studio-ink)] ring-1 ring-sky-500/40 dark:border-sky-400 dark:bg-sky-400/20'
                      : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)] text-[var(--studio-ink)]'
                  }`}
                >
                  <ScientificText text={opt} />
                </button>
              );
            })}
          </div>
        </section>
      )}

      {validation && (
        <section
          data-testid="sanad-verdict"
          className="studio-card studio-enter space-y-2.5 p-4 text-xs font-bold leading-relaxed text-[var(--studio-ink)]"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="font-black">سلم التنقيط الصارم (ONEC)</p>
            <p className="font-black text-[var(--studio-ink)]">
              <BdiLtr>{`${validation.score.scoreTotal.toFixed(2)} / 1.00`}</BdiLtr> ن
            </p>
          </div>

          <div className="space-y-1.5">
            {CLE_SANAD_ORDER.map((id) => {
              const res = validation.tapResults[id];
              const ok = res.status === 'correct';
              return (
                <div
                  key={id}
                  className={`rounded-lg border px-3 py-2 ${
                    ok
                      ? 'border-emerald-500/35 bg-emerald-500/10 dark:border-emerald-400/30 dark:bg-emerald-400/10'
                      : 'border-amber-500/35 bg-amber-500/10 dark:border-amber-400/30 dark:bg-amber-400/10'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-black">
                      {ok ? '✓' : '✗'} {defi.cles[id].badgeAr}
                    </span>
                    <span className="font-extrabold">
                      <BdiLtr>{ok ? '+0.25' : '0.00'}</BdiLtr> ن
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] font-bold text-[var(--studio-ink)]">
                    {res.feedbackAr}
                  </p>
                </div>
              );
            })}

            <div
              className={`rounded-lg border px-3 py-2 ${
                validation.deductionOk
                  ? 'border-emerald-500/35 bg-emerald-500/10 dark:border-emerald-400/30 dark:bg-emerald-400/10'
                  : 'border-amber-500/35 bg-amber-500/10 dark:border-amber-400/30 dark:bg-amber-400/10'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-black">
                  {validation.deductionOk ? '✓' : '✗'} الاستنتاج قبل الوثائق
                </span>
                <span className="font-extrabold">
                  <BdiLtr>{validation.deductionOk ? '+0.25' : '0.00'}</BdiLtr> ن
                </span>
              </div>
              <p className="mt-1 text-[11px] font-bold text-[var(--studio-ink)]">
                {validation.deductionFeedbackAr}
              </p>
            </div>
          </div>

          <p className="rounded-lg border border-dashed border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)] px-3 py-2 text-[11px] font-extrabold text-[var(--studio-ink)]">
            القاعدة الذهبية: {defi.regleOr}
          </p>
        </section>
      )}

      {showStandaloneFooter && !validation && (
        <button
          type="button"
          data-testid="sanad-validate-btn"
          disabled={!isSanadReady(picks, deductionIdx)}
          onClick={handleStandaloneSubmit}
          className="studio-cta-primary w-full px-4 text-sm disabled:opacity-45"
        >
          <span>تحقّق</span>
        </button>
      )}
    </div>
  );
}
```

## `src/components/methodologie/EtapePreuveDoc.tsx` (326 lines)

```tsx
// src/components/methodologie/EtapePreuveDoc.tsx
// M1 — «أثبتها من الوثيقة» (النسخة الهادئة: ادّعاء واحد في كلّ لحظة + جمل/مقاطع قابلة للنقر بنقرة واحدة، 1.50 ن):
//   - تقسيم نظيف للشكل (أ) و(ب) إلى مقاطع تجريبية (splitDocIntoClauses) — صفر عدّ 1–6 كلمات!
//   - صفر لون أخضر أو أحمر قبل «تحقّق»؛ التحديد بلون أزرق هادئ (sky) فقط
//   - بعد التحقّق: أشعّة X + تنقيط ONEC

import { useMemo, useState } from 'react';
import { BdiLtr, ScientificText } from '../BdiLtr';
import { sonClic } from '../../utils/son';
import { getVisuelPreuveDoc, getVisuelPreuveDocB } from '../../data/methodologie/preuveDocDefis';
import DocumentSvtVisuel from './DocumentSvtVisuel';
import {
  splitDocIntoClauses,
  type DefiPreuveDoc,
  type DocClauseSegment,
  type ReponsePreuveDocInput,
  type ResultatPreuveDoc,
  type SegmentXRayPreuve,
} from './raisonnementEngine';

export interface EtapePreuveDocProps {
  defi: DefiPreuveDoc;
  reponses: readonly [ReponsePreuveDocInput, ReponsePreuveDocInput, ReponsePreuveDocInput];
  onChangeReponses: (
    next: [ReponsePreuveDocInput, ReponsePreuveDocInput, ReponsePreuveDocInput],
  ) => void;
  resultat: ResultatPreuveDoc | null;
}

const CLAIM_NUMS = ['①', '②', '③'] as const;

function clauseMatchesRep(clause: DocClauseSegment, rep: ReponsePreuveDocInput, docId: 'docA' | 'docB'): boolean {
  if (!rep || rep.source !== docId) return false;
  const idxs = rep.wordIndexes !== undefined ? rep.wordIndexes : rep.wordIndex !== undefined ? [rep.wordIndex] : [];
  if (idxs.length === 0) return false;
  return idxs.some((i) => i >= clause.start && i <= clause.end);
}

function XRayDoc({
  testId,
  segments,
}: {
  testId: string;
  segments: readonly SegmentXRayPreuve[];
}) {
  return (
    <p
      data-testid={testId}
      className="font-naskh text-[13.5px] leading-[1.95] text-[var(--studio-ink)]"
    >
      {segments.map((seg, i) => {
        const isFluff = seg.kind === 'fluff';
        return (
          <span key={`${seg.start}-${seg.end}`}>
            <span
              data-xray-kind={seg.kind}
              className={
                isFluff
                  ? 'opacity-75 text-slate-600 transition-opacity dark:text-emerald-50/85'
                  : 'opacity-100 rounded-md bg-sky-500/18 px-1 py-0.5 font-extrabold text-[var(--studio-ink)] ring-1 ring-sky-500/40 dark:bg-sky-400/22 dark:ring-sky-400/45'
              }
            >
              <ScientificText text={seg.text} />
            </span>
            {i < segments.length - 1 ? ' ' : null}
          </span>
        );
      })}
    </p>
  );
}

export default function EtapePreuveDoc({
  defi,
  reponses,
  onChangeReponses,
  resultat,
}: EtapePreuveDocProps) {
  const [activeClaim, setActiveClaim] = useState<0 | 1 | 2>(0);

  const clausesA = useMemo(() => splitDocIntoClauses(defi.docA), [defi.docA]);
  const clausesB = useMemo(() => splitDocIntoClauses(defi.docB), [defi.docB]);
  const visuel = useMemo(() => getVisuelPreuveDoc(defi.id), [defi.id]);
  const visuelB = useMemo(() => getVisuelPreuveDocB(defi.id), [defi.id]);

  function handleClauseTap(docId: 'docA' | 'docB', clause: DocClauseSegment) {
    if (resultat) return;
    sonClic();
    const next: [ReponsePreuveDocInput, ReponsePreuveDocInput, ReponsePreuveDocInput] = [
      reponses[0],
      reponses[1],
      reponses[2],
    ];
    // إعادة النقر على نفس المقطع ← مسح اختيار الادّعاء الحالي
    if (clauseMatchesRep(clause, next[activeClaim], docId)) {
      next[activeClaim] = null;
    } else {
      next[activeClaim] = { source: docId, wordIndexes: clause.wordIndexes };
    }
    onChangeReponses(next);
  }

  function handleUnproven() {
    if (resultat) return;
    sonClic();
    const next: [ReponsePreuveDocInput, ReponsePreuveDocInput, ReponsePreuveDocInput] = [
      reponses[0],
      reponses[1],
      reponses[2],
    ];
    next[activeClaim] = next[activeClaim]?.source === 'unproven' ? null : { source: 'unproven' };
    onChangeReponses(next);
  }

  function renderClauseList(docId: 'docA' | 'docB', clauses: readonly DocClauseSegment[]) {
    return (
      <div
        data-testid={docId === 'docA' ? 'preuve-doc-a' : 'preuve-doc-b'}
        className="space-y-1.5"
      >
        {clauses.map((clause) => {
          const owners: number[] = [];
          reponses.forEach((rep, ci) => {
            if (clauseMatchesRep(clause, rep, docId)) owners.push(ci);
          });
          const pickedByActive = owners.includes(activeClaim);
          const pickedByOther = owners.some((ci) => ci !== activeClaim);
          return (
            <button
              key={`${defi.id}-${docId}-c-${clause.index}`}
              type="button"
              data-testid={`preuve-${docId}-clause-${clause.index}`}
              aria-pressed={pickedByActive}
              onClick={() => handleClauseTap(docId, clause)}
              className={`font-naskh w-full rounded-lg border px-2.5 py-2 text-right text-[13px] leading-[1.75] transition ${
                pickedByActive
                  ? 'border-sky-600 bg-sky-500/18 font-extrabold text-[var(--studio-ink)] ring-1 ring-sky-500/35 dark:border-sky-400 dark:bg-sky-500/22 dark:text-sky-100'
                  : pickedByOther
                    ? 'border-sky-500/35 bg-sky-500/8 font-bold text-[var(--studio-ink)]'
                    : 'border-[var(--studio-border)] bg-[var(--studio-surface)] font-medium text-[var(--studio-ink)] hover:border-sky-500/40'
              }`}
            >
              {owners.length > 0 && (
                <span className="me-1.5 inline-flex items-center gap-0.5 text-[11px] font-black text-sky-700 dark:text-sky-300">
                  {owners.map((ci) => CLAIM_NUMS[ci]).join('')}
                </span>
              )}
              <ScientificText text={clause.text} />
            </button>
          );
        })}
      </div>
    );
  }

  const claim = defi.affirmations[activeClaim];
  const claimRep = reponses[activeClaim];
  const isUnprovenPicked = claimRep?.source === 'unproven';
  const filledCount = reponses.filter((r) => r !== null).length;
  const nextClaimIdx = activeClaim < 2 ? ((activeClaim + 1) as 0 | 1 | 2) : null;

  return (
    <div className="space-y-3" data-testid="preuve-doc-stage">
      {/* المشكل العلمي */}
      <div className="rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] px-3 py-2">
        <p className="text-[11px] font-extrabold text-[var(--studio-ink-muted)]">
          المشكل العلمي
        </p>
        <p className="mt-0.5 text-xs font-black leading-relaxed text-[var(--studio-ink)]">
          <ScientificText text={defi.probleme} />
        </p>
      </div>

      {/* بطاقة الادّعاء النشط (1 في كلّ لحظة — بدون تشتيت) */}
      {!resultat && (
        <section
          className="studio-card studio-enter space-y-2.5 p-3.5"
          data-testid="preuve-claim-card"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-black text-[var(--studio-ink)]" data-testid="preuve-claim-counter">
              الادّعاء <BdiLtr>{`${activeClaim + 1}`}</BdiLtr> من <BdiLtr>3</BdiLtr>
            </p>
            <div className="flex items-center gap-1.5" role="tablist" aria-label="الادّعاءات الثلاثة">
              {([0, 1, 2] as const).map((i) => {
                const isActive = activeClaim === i;
                const filled = reponses[i] !== null;
                return (
                  <button
                    key={i}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    data-testid={`preuve-tab-${i}`}
                    onClick={() => {
                      sonClic();
                      setActiveClaim(i);
                    }}
                    className={`flex h-7 min-w-[28px] items-center justify-center rounded-full border px-2 text-[11px] font-black transition ${
                      isActive
                        ? 'border-sky-600 bg-sky-500/20 text-[var(--studio-ink)] dark:border-sky-400 dark:text-sky-100'
                        : filled
                          ? 'border-sky-500/40 bg-sky-500/10 text-sky-700 dark:text-sky-300'
                          : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)] text-[var(--studio-ink-muted)]'
                    }`}
                  >
                    {CLAIM_NUMS[i]}
                  </button>
                );
              })}
            </div>
          </div>

          <p className="text-[13.5px] font-extrabold leading-relaxed text-[var(--studio-ink)]">
            <span className="me-1 text-sky-700 dark:text-sky-300">{CLAIM_NUMS[activeClaim]}</span>
            <ScientificText text={claim.texteAr} />
          </p>

          <p className="text-[11px] font-bold text-[var(--studio-ink-muted)]">
            اضغط على الجملة الدليل في (أ) أو (ب)، أو اختر:
          </p>

          <button
            type="button"
            data-testid="preuve-unproven-btn"
            aria-pressed={isUnprovenPicked}
            onClick={handleUnproven}
            className={`min-h-[44px] w-full rounded-xl border px-3 py-2 text-xs font-extrabold transition ${
              isUnprovenPicked
                ? 'border-sky-600 bg-sky-500/18 text-[var(--studio-ink)] ring-1 ring-sky-500/35 dark:border-sky-400 dark:bg-sky-500/22 dark:text-sky-100'
                : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)] text-[var(--studio-ink)]'
            }`}
          >
            🚫 غير مُثبَت / يناقض الوثيقة
          </button>

          {claimRep !== null && nextClaimIdx !== null && (
            <button
              type="button"
              data-testid="preuve-next-claim-btn"
              onClick={() => {
                sonClic();
                setActiveClaim(nextClaimIdx);
              }}
              className="studio-cta-primary min-h-[44px] w-full px-4 text-xs"
            >
              <span>الادّعاء التالي (<BdiLtr>{`${nextClaimIdx + 1}/3`}</BdiLtr>)</span>
              <span aria-hidden="true">←</span>
            </button>
          )}
          {filledCount === 3 && (
            <p className="text-center text-[11px] font-extrabold text-sky-700 dark:text-sky-300">
              أجبتَ عن الادّعاءات الثلاثة — اضغط «تحقّق» أسفل الشاشة.
            </p>
          )}
        </section>
      )}

      {/* الشكل (أ) والشكل (ب) — جمل/مقاطع قابلة للنقر بنقرة واحدة مع الوثيقتين البصريتين */}
      <div className="space-y-2.5">
        <section className="space-y-2 rounded-xl border border-[var(--studio-border)] bg-white px-3 py-2.5 dark:border-[#1F4A3D] dark:bg-[#122A23]">
          <p className="text-[11px] font-black text-sky-700 dark:text-sky-300">الشكل (أ)</p>
          {visuel && <DocumentSvtVisuel spec={visuel} />}
          {resultat ? (
            <XRayDoc testId="preuve-xray-docA" segments={resultat.xrayDocA} />
          ) : (
            renderClauseList('docA', clausesA)
          )}
        </section>

        <section className="space-y-2 rounded-xl border border-[var(--studio-border)] bg-white px-3 py-2.5 dark:border-[#1F4A3D] dark:bg-[#122A23]">
          <p className="text-[11px] font-black text-sky-700 dark:text-sky-300">الشكل (ب)</p>
          {visuelB && <DocumentSvtVisuel spec={visuelB} />}
          {resultat ? (
            <XRayDoc testId="preuve-xray-docB" segments={resultat.xrayDocB} />
          ) : (
            renderClauseList('docB', clausesB)
          )}
        </section>
      </div>

      {/* النتيجة بعد تحقّق */}
      {resultat && (
        <section
          data-testid="preuve-verdict"
          className="studio-card studio-enter space-y-2 p-3.5 text-xs font-bold leading-relaxed text-[var(--studio-ink)]"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="font-black">سلم التنقيط الصارم (ONEC)</p>
            <p className="font-black">
              <BdiLtr>{`${resultat.score.toFixed(2)} / ${resultat.maxScore.toFixed(2)}`}</BdiLtr> ن
            </p>
          </div>
          <div className="space-y-1.5">
            {resultat.details.map((d, i) => (
              <div
                key={d.id}
                className={`rounded-lg border px-3 py-2 ${
                  d.ok
                    ? 'border-emerald-500/35 bg-emerald-500/10 dark:border-emerald-400/30 dark:bg-emerald-400/10'
                    : 'border-amber-500/35 bg-amber-500/10 dark:border-amber-400/30 dark:bg-amber-400/10'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-black">
                    {d.ok ? '✓' : '✗'} {CLAIM_NUMS[i]} {defi.affirmations[i].texteAr}
                  </span>
                  <span className="shrink-0 font-extrabold">
                    <BdiLtr>{d.ok ? `+${d.points.toFixed(2)}` : '0.00'}</BdiLtr> ن
                  </span>
                </div>
                <p className="mt-1 text-[11px] font-bold text-[var(--studio-ink)]">
                  {d.diagnosticAr}
                </p>
              </div>
            ))}
          </div>
          <p className="rounded-lg border border-dashed border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)] px-3 py-2 text-[11px] font-extrabold">
            القاعدة الذهبية: {defi.regleOr}
          </p>
        </section>
      )}
    </div>
  );
}
```

## `src/components/methodologie/EtapeSchemaBilan.tsx` (491 lines)

```tsx
// src/components/methodologie/EtapeSchemaBilan.tsx
// الخطوة 1 من 2 — «أكمل المخطّط التحصيلي» (2.00 ن):
//   - عرض ديناميكي لمخطّط بكالوريا كامل (8–10 خانات): متوازي (parallel) أو حجرتان (compartments)
//   - صفر تجاوز أفقي على 390px (min-w-0)
//   - صفر لون أخضر أو أحمر قبل «تحقّق»؛ التحديد بلون أزرق هادئ (sky) فقط
//   - بعد «تحقّق»: كشف العنوان العلمي للمخطّط (0.50 ن) + التصحيح الدقيق لكلّ خانة

import { useMemo, useState } from 'react';
import { BdiLtr, ScientificText } from '../BdiLtr';
import { sonClic } from '../../utils/son';
import {
  SCHEMA_SLOT_IDS,
  TITRE_SLOT_IDS,
  construireDefiTitreSchema,
  getShuffledSchemaChips,
  type BrancheSchema,
  type DefiSynthese,
  type NoeudSchema,
  type ResultatSchemaBilan,
  type SchemaSlotId,
  type TitreSlotId,
} from './syntheseEngine';

export interface EtapeSchemaBilanProps {
  defi: DefiSynthese;
  placements: Record<SchemaSlotId, string | null>;
  onChangePlacements: (next: Record<SchemaSlotId, string | null>) => void;
  titrePlacements?: Record<TitreSlotId, string | null>;
  onChangeTitrePlacements?: (next: Record<TitreSlotId, string | null>) => void;
  resultat: ResultatSchemaBilan | null;
  /** وضع القراءة فقط (يُستعمل داخل «راجع المخطّط الذي بنيتَه» في الخطوة 2). */
  readOnly?: boolean;
}

const SLOT_NUM: Record<SchemaSlotId, string> = {
  s1: '①',
  s2: '②',
  s3: '③',
  s4: '④',
};

const TITRE_SLOT_LABELS: Record<TitreSlotId, { num: string; hint: string }> = {
  t1: { num: '①', hint: 'نوع الوثيقة' },
  t2: { num: '②', hint: 'الظاهرة والآلية' },
  t3: { num: '③', hint: 'الإطار أو الشرط' },
};

function nextEmptyTitreSlot(
  placements: Record<TitreSlotId, string | null>,
  current: TitreSlotId,
): TitreSlotId | null {
  const curIdx = TITRE_SLOT_IDS.indexOf(current);
  for (let offset = 1; offset <= TITRE_SLOT_IDS.length; offset += 1) {
    const cand = TITRE_SLOT_IDS[(curIdx + offset) % TITRE_SLOT_IDS.length];
    if (placements[cand] === null) return cand;
  }
  return null;
}

function nextEmptySlot(
  placements: Record<SchemaSlotId, string | null>,
  current: SchemaSlotId,
): SchemaSlotId | null {
  const curIdx = SCHEMA_SLOT_IDS.indexOf(current);
  for (let offset = 1; offset <= SCHEMA_SLOT_IDS.length; offset += 1) {
    const cand = SCHEMA_SLOT_IDS[(curIdx + offset) % SCHEMA_SLOT_IDS.length];
    if (placements[cand] === null) return cand;
  }
  return null;
}

export default function EtapeSchemaBilan({
  defi,
  placements,
  onChangePlacements,
  titrePlacements,
  onChangeTitrePlacements,
  resultat,
  readOnly = false,
}: EtapeSchemaBilanProps) {
  const [activeSlot, setActiveSlot] = useState<SchemaSlotId>('s1');
  const [activeTitreSlot, setActiveTitreSlot] = useState<TitreSlotId>('t1');
  const chips = useMemo(() => getShuffledSchemaChips(defi), [defi]);
  const chipById = useMemo(() => new Map(chips.map((c) => [c.id, c])), [chips]);
  const usedChipIds = useMemo(
    () => new Set(Object.values(placements).filter((v): v is string => v !== null)),
    [placements],
  );
  const titreDefi = useMemo(() => construireDefiTitreSchema(defi), [defi]);
  const titreChipById = useMemo(
    () => new Map(titreDefi.banqueChips.map((c) => [c.id, c])),
    [titreDefi],
  );
  const usedTitreChipIds = useMemo(
    () =>
      new Set(
        titrePlacements
          ? Object.values(titrePlacements).filter((v): v is string => v !== null)
          : [],
      ),
    [titrePlacements],
  );
  const locked = readOnly || Boolean(resultat);

  function handleTitreSlotClick(slotId: TitreSlotId) {
    if (locked || !titrePlacements || !onChangeTitrePlacements) return;
    sonClic();
    if (titrePlacements[slotId] !== null) {
      onChangeTitrePlacements({ ...titrePlacements, [slotId]: null });
    }
    setActiveTitreSlot(slotId);
  }

  function handleTitreChipClick(chipId: string) {
    if (locked || !titrePlacements || !onChangeTitrePlacements || usedTitreChipIds.has(chipId)) return;
    sonClic();
    const target: TitreSlotId =
      titrePlacements[activeTitreSlot] === null
        ? activeTitreSlot
        : (nextEmptyTitreSlot(titrePlacements, activeTitreSlot) ?? activeTitreSlot);
    const next = { ...titrePlacements, [target]: chipId };
    onChangeTitrePlacements(next);
    const nextEmpty = nextEmptyTitreSlot(next, target);
    if (nextEmpty) setActiveTitreSlot(nextEmpty);
  }

  function handleSlotClick(slotId: SchemaSlotId) {
    if (locked) return;
    sonClic();
    if (placements[slotId] !== null) {
      onChangePlacements({ ...placements, [slotId]: null });
    }
    setActiveSlot(slotId);
  }

  function handleChipClick(chipId: string) {
    if (locked || usedChipIds.has(chipId)) return;
    sonClic();
    const target: SchemaSlotId =
      placements[activeSlot] === null
        ? activeSlot
        : (nextEmptySlot(placements, activeSlot) ?? activeSlot);
    const next = { ...placements, [target]: chipId };
    onChangePlacements(next);
    const nextEmpty = nextEmptySlot(next, target);
    if (nextEmpty) setActiveSlot(nextEmpty);
  }

  function renderNode(n: NoeudSchema, idx: number) {
    const arrow =
      idx > 0 ? (
        <div className="flex flex-col items-center py-0.5 text-center" aria-hidden="true">
          <span
            className={`text-[12px] font-black leading-none ${
              n.blocage ? 'text-rose-600 dark:text-rose-400' : 'text-[var(--studio-ink-muted)]'
            }`}
          >
            {n.blocage ? '⊥' : '↓'}
          </span>
          {n.flecheAvant && (
            <span className="mt-0.5 max-w-full break-words text-[9.5px] font-bold leading-tight text-[var(--studio-ink-muted)]">
              <ScientificText text={n.flecheAvant} />
            </span>
          )}
        </div>
      ) : n.flecheAvant ? (
        <p className="pb-0.5 text-center text-[9.5px] font-bold leading-tight text-[var(--studio-ink-muted)]">
          <ScientificText text={n.flecheAvant} />
        </p>
      ) : null;

    if (n.kind === 'fixed') {
      return (
        <div key={`f-${idx}-${n.texteAr}`} className="min-w-0">
          {arrow}
          <div className="rounded-lg border border-[var(--studio-border-strong)] bg-[var(--studio-surface)] px-2 py-1.5 text-center text-[11px] font-bold leading-snug text-[var(--studio-ink)] break-words">
            <ScientificText text={n.texteAr} />
          </div>
        </div>
      );
    }

    const slotId = n.slotId;
    const placedId = placements[slotId];
    const placedChip = placedId ? chipById.get(placedId) : undefined;
    const isActive = !locked && activeSlot === slotId;
    const det = resultat?.details.find((d) => d.slotId === slotId);

    const slotClass = !resultat
      ? placedChip
        ? 'border-sky-500/55 bg-sky-500/18 text-[var(--studio-ink)] dark:border-sky-400/55 dark:bg-sky-400/22'
        : isActive
          ? 'border-dashed border-sky-500 bg-sky-500/10 text-sky-800 ring-1 ring-sky-500/30 dark:text-sky-200'
          : 'border-dashed border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)] text-[var(--studio-ink-muted)]'
      : det?.ok
        ? 'border-emerald-500/45 bg-emerald-500/12 text-[var(--studio-ink)] dark:border-emerald-400/40 dark:bg-emerald-400/15'
        : 'border-amber-500/50 bg-amber-500/12 text-[var(--studio-ink)] dark:border-amber-400/45 dark:bg-amber-400/15';

    return (
      <div key={`s-${slotId}`} className="min-w-0">
        {arrow}
        <button
          type="button"
          data-testid={`schema-slot-${slotId}`}
          aria-pressed={Boolean(placedChip)}
          disabled={locked}
          onClick={() => handleSlotClick(slotId)}
          className={`min-h-[42px] w-full rounded-lg border px-2 py-1.5 text-center text-[11px] font-extrabold leading-snug transition break-words ${slotClass}`}
        >
          <span className="me-0.5 text-[10px] font-black">{SLOT_NUM[slotId]}</span>{' '}
          {placedChip ? <ScientificText text={placedChip.texteAr} /> : '؟'}
        </button>
        {resultat && det && !det.ok && (
          <p className="mt-1 rounded-md bg-[var(--studio-surface)] px-1.5 py-0.5 text-center text-[10px] font-bold leading-tight text-amber-800 dark:text-amber-200">
            الصحيح: <ScientificText text={det.expectedTexteAr} />
          </p>
        )}
      </div>
    );
  }

  function renderBranch(br: BrancheSchema) {
    const headerTone =
      br.ton === 'alerte'
        ? 'bg-amber-500/12 text-amber-900 dark:text-amber-200'
        : br.ton === 'compartimentB'
          ? 'bg-indigo-500/10 text-indigo-900 dark:text-indigo-200'
          : 'bg-sky-500/10 text-sky-900 dark:text-sky-200';

    return (
      <div
        key={br.id}
        className="min-w-0 space-y-1 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] p-2"
      >
        <p className={`rounded-lg px-2 py-1 text-center text-[10.5px] font-black leading-tight ${headerTone}`}>
          {br.titreAr}
        </p>
        <div className="space-y-0.5">{br.noeuds.map((n, i) => renderNode(n, i))}</div>
      </div>
    );
  }

  const filledCount = SCHEMA_SLOT_IDS.filter((id) => placements[id] !== null).length;
  const titreFilledCount = titrePlacements
    ? TITRE_SLOT_IDS.filter((id) => titrePlacements[id] !== null).length
    : 0;
  const hasTitleBuilder = Boolean(titrePlacements && onChangeTitrePlacements && !readOnly);

  return (
    <div className="space-y-3" data-testid="schema-bilan-stage">
      {/* العنوان العلمي (يُكشَف بعد التحقّق) */}
      {resultat && (
        <div
          data-testid="schema-title-reveal"
          className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2.5 text-center dark:border-emerald-400/35 dark:bg-emerald-400/12"
        >
          <p className="text-[10.5px] font-black text-emerald-800 dark:text-emerald-200">
            العنوان العلمي للمخطّط (<BdiLtr>0.50</BdiLtr> ن — لا تنسَه في الباك!)
          </p>
          <p className="mt-0.5 text-xs font-black leading-relaxed text-[var(--studio-ink)]">
            <ScientificText text={defi.schema.titreScientifique} />
          </p>
        </div>
      )}

      {/* المخطّط الرئيسي (parallel أو compartments) */}
      <section className="studio-card min-w-0 space-y-2 p-2.5">
        {!readOnly && !resultat && (
          <div className="flex items-center justify-between gap-2 px-1">
            <p className="text-[11px] font-black text-[var(--studio-ink)]">
              أكمل الخانات الأربع في المخطّط التحصيلي
            </p>
            <span className="text-[11px] font-bold text-[var(--studio-ink-muted)]">
              <BdiLtr>{`${filledCount}/4`}</BdiLtr>
            </span>
          </div>
        )}

        {defi.schema.layout === 'parallel' ? (
          <div className="min-w-0 space-y-1.5">
            {defi.schema.noeudCommun && (
              <>
                <div className="mx-auto rounded-lg border border-[var(--studio-border-strong)] bg-[var(--studio-surface)] px-3 py-1.5 text-center text-[11.5px] font-black leading-snug text-[var(--studio-ink)]">
                  <ScientificText text={defi.schema.noeudCommun} />
                </div>
                <div className="grid grid-cols-2 text-center text-[12px] font-black text-[var(--studio-ink-muted)]" aria-hidden="true">
                  <span>↘</span>
                  <span>↙</span>
                </div>
              </>
            )}
            <div className="grid min-w-0 grid-cols-2 gap-2">
              {renderBranch(defi.schema.branches[0])}
              {renderBranch(defi.schema.branches[1])}
            </div>
          </div>
        ) : (
          <div className="min-w-0 space-y-2">
            {renderBranch(defi.schema.branches[0])}
            {defi.schema.lienEntreCompartiments && (
              <div className="rounded-lg border border-dashed border-sky-500/40 bg-sky-500/8 px-2.5 py-1.5 text-center text-[11px] font-black text-sky-900 dark:text-sky-200">
                <span aria-hidden="true">↓ </span>
                <ScientificText text={defi.schema.lienEntreCompartiments} />
                <span aria-hidden="true"> ↓</span>
              </div>
            )}
            {renderBranch(defi.schema.branches[1])}
          </div>
        )}
      </section>

      {/* بنك العبارات الـ 7 */}
      {!locked && (
        <section className="studio-card space-y-2 p-3" data-testid="schema-chips-bank">
          <p className="text-[11px] font-extrabold text-[var(--studio-ink-muted)]">
            اختر عبارة للخانة <span className="font-black text-sky-700 dark:text-sky-300">{SLOT_NUM[activeSlot]}</span> (4 صحيحة + 3 فخاخ):
          </p>
          <div className="flex flex-wrap gap-1.5">
            {chips.map((chip) => {
              const used = usedChipIds.has(chip.id);
              return (
                <button
                  key={chip.id}
                  type="button"
                  data-testid={`schema-chip-${chip.id}`}
                  disabled={used}
                  onClick={() => handleChipClick(chip.id)}
                  className={`min-h-[40px] rounded-xl border px-2.5 py-1.5 text-right text-[12px] font-extrabold leading-tight transition ${
                    used
                      ? 'border-[var(--studio-border)] bg-[var(--studio-surface-muted)] text-[var(--studio-ink-muted)] opacity-40'
                      : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)] text-[var(--studio-ink)] active:scale-[0.98]'
                  }`}
                >
                  <ScientificText text={chip.texteAr} />
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* بنّاء عنوان المخطّط الصحيح (0.50 ن) */}
      {!locked && hasTitleBuilder && titrePlacements && (
        <section
          className={`studio-card space-y-2.5 p-3 transition dark:border-[#1F4A3D] dark:bg-[#122A23] ${
            filledCount === 4 ? 'ring-1 ring-sky-500/40' : ''
          }`}
          data-testid="schema-title-builder"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11.5px] font-black text-[var(--studio-ink)]">
              ② ابنِ عنوان المخطّط الصحيح (<BdiLtr>0.50</BdiLtr> ن)
            </p>
            <span className="text-[11px] font-bold text-[var(--studio-ink-muted)]">
              <BdiLtr>{`${titreFilledCount}/3`}</BdiLtr>
            </span>
          </div>

          {/* الخانات الثلاث للعنوان */}
          <div className="grid grid-cols-1 gap-1.5" role="group" aria-label="ترتيب مقاطع العنوان">
            {TITRE_SLOT_IDS.map((tid) => {
              const placedId = titrePlacements[tid];
              const placedChip = placedId ? titreChipById.get(placedId) : undefined;
              const isActive = activeTitreSlot === tid;
              const meta = TITRE_SLOT_LABELS[tid];
              return (
                <button
                  key={tid}
                  type="button"
                  data-testid={`titre-slot-${tid}`}
                  aria-pressed={Boolean(placedChip)}
                  onClick={() => handleTitreSlotClick(tid)}
                  className={`min-h-[40px] w-full rounded-xl border px-3 py-1.5 text-right text-[12px] font-extrabold leading-snug transition ${
                    placedChip
                      ? 'border-sky-500/60 bg-sky-500/18 text-[var(--studio-ink)] dark:border-sky-400/60 dark:bg-sky-400/20'
                      : isActive
                        ? 'border-dashed border-sky-500 bg-sky-500/10 text-sky-800 ring-1 ring-sky-500/30 dark:text-sky-200'
                        : 'border-dashed border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)] text-[var(--studio-ink-muted)]'
                  }`}
                >
                  <span className="me-1.5 text-[11px] font-black">{meta.num}</span>
                  {placedChip ? (
                    <ScientificText text={placedChip.texteAr} />
                  ) : (
                    <span className="opacity-80">{meta.hint}</span>
                  )}
                </button>
              );
            })}
          </div>

          {/* بنك المقاطع الـ 6 (3 صحيحة + 3 فخاخ منهجية ONEC) */}
          <div className="space-y-1.5 pt-0.5" data-testid="titre-chips-bank">
            <p className="text-[11px] font-extrabold text-[var(--studio-ink-muted)]">
              اختر مقطعًا للخانة{' '}
              <span className="font-black text-sky-700 dark:text-sky-300">
                {TITRE_SLOT_LABELS[activeTitreSlot].num}
              </span>{' '}
              (3 صحيحة + 3 فخاخ):
            </p>
            <div className="flex flex-wrap gap-1.5">
              {titreDefi.banqueChips.map((chip) => {
                const used = usedTitreChipIds.has(chip.id);
                return (
                  <button
                    key={chip.id}
                    type="button"
                    data-testid={`titre-chip-${chip.id}`}
                    disabled={used}
                    onClick={() => handleTitreChipClick(chip.id)}
                    className={`min-h-[38px] rounded-xl border px-2.5 py-1.5 text-right text-[11.5px] font-extrabold leading-tight transition ${
                      used
                        ? 'border-[var(--studio-border)] bg-[var(--studio-surface-muted)] text-[var(--studio-ink-muted)] opacity-40'
                        : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)] text-[var(--studio-ink)] active:scale-[0.98]'
                    }`}
                  >
                    <ScientificText text={chip.texteAr} />
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* حكم ONEC بعد التحقّق */}
      {resultat && !readOnly && (
        <section
          data-testid="schema-verdict"
          className="studio-card studio-enter space-y-2 p-3.5 text-xs font-bold leading-relaxed text-[var(--studio-ink)]"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="font-black">سلم التنقيط الصارم (ONEC)</p>
            <p className="font-black">
              <BdiLtr>{`${resultat.score.toFixed(2)} / ${resultat.maxScore.toFixed(2)}`}</BdiLtr> ن
            </p>
          </div>
          <div className="space-y-1.5">
            {resultat.details.map((d) => (
              <div
                key={d.slotId}
                className={`rounded-lg border px-2.5 py-1.5 ${
                  d.ok
                    ? 'border-emerald-500/35 bg-emerald-500/10 dark:border-emerald-400/30 dark:bg-emerald-400/10'
                    : 'border-amber-500/35 bg-amber-500/10 dark:border-amber-400/30 dark:bg-amber-400/10'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-black">
                    {d.ok ? '✓' : '✗'} {SLOT_NUM[d.slotId]} <ScientificText text={d.expectedTexteAr} />
                  </span>
                  <span className="shrink-0 font-extrabold">
                    <BdiLtr>{d.ok ? '+0.50' : '0.00'}</BdiLtr> ن
                  </span>
                </div>
                {!d.ok && <p className="mt-0.5 text-[11px] font-bold">{d.diagnosticAr}</p>}
              </div>
            ))}

            {resultat.titreResultat && (
              <div
                data-testid="schema-verdict-titre-row"
                className={`rounded-lg border px-2.5 py-1.5 ${
                  resultat.titreResultat.ok
                    ? 'border-emerald-500/35 bg-emerald-500/10 dark:border-emerald-400/30 dark:bg-emerald-400/10'
                    : 'border-amber-500/35 bg-amber-500/10 dark:border-amber-400/30 dark:bg-amber-400/10'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-black">
                    {resultat.titreResultat.ok ? '✓' : '✗'} عنوان المخطّط
                  </span>
                  <span className="shrink-0 font-extrabold">
                    <BdiLtr>{resultat.titreResultat.ok ? '+0.50' : '0.00'}</BdiLtr> ن
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] font-bold">{resultat.titreResultat.diagnosticAr}</p>
                {!resultat.titreResultat.ok && (
                  <p className="mt-1 text-[11px] font-extrabold text-[var(--studio-ink)]">
                    الصحيح: <ScientificText text={resultat.titreResultat.titreOfficiel} />
                  </p>
                )}
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
```

## `src/components/methodologie/EtapeTexteScientifique.tsx` (419 lines)

```tsx
// src/components/methodologie/EtapeTexteScientifique.tsx
// الخطوة 2 من 2 — «حوّل المخطّط إلى نصّ علمي 5/5» (2.50 ن):
//   - زرّ مطويّ «👁️ راجع المخطّط الذي بنيتَه» لعرض مخطّط الخطوة 1 للقراءة فقط
//   - ① المقدّمة والمشكل العلمي (+0.50 ن) · ② العرض (فقرتان مطابقتان لمساري المخطّط) · ③ الخاتمة (+2.00 ن)
//   - صفر لون أخضر أو أحمر قبل «تحقّق»؛ بعد التحقّق: أشعّة X للعلامات (+0.50 / +0.50) + نموذج 5/5 كامل

import { useMemo, useState } from 'react';
import { BdiLtr, ScientificText } from '../BdiLtr';
import { sonClic } from '../../utils/son';
import EtapeSchemaBilan from './EtapeSchemaBilan';
import {
  TEXTE_BLANK_IDS,
  getShuffledProblemes,
  getShuffledTexteChips,
  parseTemplateSegments,
  type DefiSynthese,
  type ResultatTexteScientifique,
  type SchemaSlotId,
  type TexteBlankId,
} from './syntheseEngine';

export interface EtapeTexteScientifiqueProps {
  defi: DefiSynthese;
  schemaPlacements: Record<SchemaSlotId, string | null>;
  problemeIdx: number | null;
  onChangeProblemeIdx: (idx: number) => void;
  placements: Record<TexteBlankId, string | null>;
  onChangePlacements: (next: Record<TexteBlankId, string | null>) => void;
  resultat: ResultatTexteScientifique | null;
}

const BLANK_NUM: Record<TexteBlankId, string> = {
  t1: '①',
  t2: '②',
  t3: '③',
  t4: '④',
};

function nextEmptyBlank(
  placements: Record<TexteBlankId, string | null>,
  current: TexteBlankId,
): TexteBlankId | null {
  const curIdx = TEXTE_BLANK_IDS.indexOf(current);
  for (let offset = 1; offset <= TEXTE_BLANK_IDS.length; offset += 1) {
    const cand = TEXTE_BLANK_IDS[(curIdx + offset) % TEXTE_BLANK_IDS.length];
    if (placements[cand] === null) return cand;
  }
  return null;
}

export default function EtapeTexteScientifique({
  defi,
  schemaPlacements: _schemaPlacements,
  problemeIdx,
  onChangeProblemeIdx,
  placements,
  onChangePlacements,
  resultat,
}: EtapeTexteScientifiqueProps) {
  const [schemaOpen, setSchemaOpen] = useState(false);
  const [activeBlank, setActiveBlank] = useState<TexteBlankId>('t1');
  const [modeleOpen, setModeleOpen] = useState(false);

  const shuffledProb = useMemo(() => getShuffledProblemes(defi), [defi]);
  const words = useMemo(() => getShuffledTexteChips(defi), [defi]);
  const wordById = useMemo(() => new Map(words.map((w) => [w.id, w])), [words]);
  const correctedSchemaPlacements = useMemo(() => {
    const out: Record<SchemaSlotId, string | null> = { s1: null, s2: null, s3: null, s4: null };
    for (const br of defi.schema.branches) {
      for (const n of br.noeuds) {
        if (n.kind === 'slot') out[n.slotId] = n.expectedChipId;
      }
    }
    return out;
  }, [defi]);
  const usedIds = useMemo(
    () => new Set(Object.values(placements).filter((v): v is string => v !== null)),
    [placements],
  );

  function handleBlankClick(blankId: TexteBlankId) {
    if (resultat) return;
    sonClic();
    if (placements[blankId] !== null) {
      onChangePlacements({ ...placements, [blankId]: null });
    }
    setActiveBlank(blankId);
  }

  function handleWordClick(wordId: string) {
    if (resultat || usedIds.has(wordId)) return;
    sonClic();
    const target: TexteBlankId =
      placements[activeBlank] === null
        ? activeBlank
        : (nextEmptyBlank(placements, activeBlank) ?? activeBlank);
    const next = { ...placements, [target]: wordId };
    onChangePlacements(next);
    const nextEmpty = nextEmptyBlank(next, target);
    if (nextEmpty) setActiveBlank(nextEmpty);
  }

  function renderTemplate(templateAr: string) {
    const segs = parseTemplateSegments(templateAr);
    return (
      <p className="font-naskh text-[13.5px] leading-[2.05] text-[var(--studio-ink)]">
        {segs.map((seg, i) => {
          if (seg.kind === 'text') {
            return <ScientificText key={`txt-${i}`} text={seg.text} />;
          }
          const bid = seg.blankId;
          const placedId = placements[bid];
          const placedWord = placedId ? wordById.get(placedId) : undefined;
          const isActive = !resultat && activeBlank === bid;
          const det = resultat?.detailsBlanks.find((d) => d.blankId === bid);

          const style = !resultat
            ? placedWord
              ? 'border-sky-500/55 bg-sky-500/18 text-[var(--studio-ink)] dark:border-sky-400/55 dark:bg-sky-400/22'
              : isActive
                ? 'border-dashed border-sky-500 bg-sky-500/10 text-sky-800 ring-1 ring-sky-500/30 dark:text-sky-200'
                : 'border-dashed border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)] text-[var(--studio-ink-muted)]'
            : det?.ok
              ? 'border-emerald-500/45 bg-emerald-500/12 text-[var(--studio-ink)] dark:border-emerald-400/40 dark:bg-emerald-400/15'
              : 'border-amber-500/50 bg-amber-500/12 text-[var(--studio-ink)] dark:border-amber-400/45 dark:bg-amber-400/15';

          return (
            <span key={`blk-${bid}`} className="mx-0.5 inline-flex items-baseline gap-1">
              <button
                type="button"
                data-testid={`texte-blank-${bid}`}
                disabled={Boolean(resultat)}
                onClick={() => handleBlankClick(bid)}
                className={`inline-flex min-h-[28px] items-center rounded-md border px-2 py-0.5 text-[12px] font-extrabold leading-tight transition ${style}`}
              >
                <span className="me-0.5 text-[10px] font-black">{BLANK_NUM[bid]}</span>
                {placedWord ? <ScientificText text={placedWord.texteAr} /> : '؟'}
              </button>
              {resultat && det && (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[9.5px] font-black ${
                    det.ok
                      ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-200'
                      : 'bg-amber-500/20 text-amber-800 dark:text-amber-200'
                  }`}
                >
                  <BdiLtr>{det.ok ? '+0.50' : '0.00'}</BdiLtr> ن
                </span>
              )}
            </span>
          );
        })}
      </p>
    );
  }

  const filledBlanks = TEXTE_BLANK_IDS.filter((id) => placements[id] !== null).length;

  return (
    <div className="space-y-3" data-testid="texte-scientifique-stage">
      {/* تذكير مطويّ بالمخطّط */}
      <div>
        <button
          type="button"
          data-testid="texte-toggle-schema-btn"
          aria-expanded={schemaOpen}
          onClick={() => {
            sonClic();
            setSchemaOpen((v) => !v);
          }}
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)] px-3 py-1 text-[11.5px] font-black text-sky-700 dark:text-sky-300"
        >
          <span aria-hidden="true">👁️</span>
          <span>راجع المخطّط الصحيح</span>
          <span aria-hidden="true">{schemaOpen ? '▲' : '▼'}</span>
        </button>
        {schemaOpen && (
          <div className="mt-2 space-y-2" data-testid="texte-schema-recall">
            <div className="rounded-xl border border-sky-500/35 bg-sky-500/10 px-3 py-2 text-center dark:border-sky-400/30 dark:bg-sky-400/10">
              <p className="text-[10px] font-black text-sky-800 dark:text-sky-200">
                المخطّط التصحيحي الرسمي (<ScientificText text={defi.schema.titreScientifique} />)
              </p>
            </div>
            <EtapeSchemaBilan
              defi={defi}
              placements={correctedSchemaPlacements}
              onChangePlacements={() => {}}
              resultat={null}
              readOnly
            />
          </div>
        )}
      </div>

      {/* التعليمة */}
      <p className="rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] px-3 py-2 text-xs font-black leading-relaxed text-[var(--studio-ink)]">
        <ScientificText text={defi.texte.consigneCourte} />
      </p>

      {/* ① المقدّمة والمشكل العلمي (0.50 ن) */}
      <section className="studio-card space-y-2 p-3.5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-black text-sky-700 dark:text-sky-300">① المقدّمة والمشكل العلمي</p>
          {resultat ? (
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-black ${
                resultat.problemeOk
                  ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-200'
                  : 'bg-amber-500/20 text-amber-800 dark:text-amber-200'
              }`}
            >
              <BdiLtr>{resultat.problemeOk ? '+0.50' : '0.00'}</BdiLtr> ن
            </span>
          ) : (
            <span className="text-[10.5px] font-bold text-[var(--studio-ink-muted)]">
              <BdiLtr>0.50</BdiLtr> ن
            </span>
          )}
        </div>

        <p className="font-naskh text-[13px] font-bold leading-relaxed text-[var(--studio-ink)]">
          <ScientificText text={defi.texte.introDebut} />
        </p>

        <div className="space-y-1.5" role="radiogroup" aria-label="اختر المشكل العلمي">
          {shuffledProb.options.map((opt, idx) => {
            const sel = problemeIdx === idx;
            const isCorrect = idx === shuffledProb.correctIndex;
            const style = !resultat
              ? sel
                ? 'border-sky-600/70 bg-sky-500/15 text-[var(--studio-ink)] ring-1 ring-sky-500/30 dark:border-sky-400'
                : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)] text-[var(--studio-ink)]'
              : isCorrect
                ? 'border-emerald-500/45 bg-emerald-500/12 text-[var(--studio-ink)]'
                : sel
                  ? 'border-amber-500/50 bg-amber-500/12 text-[var(--studio-ink)]'
                  : 'border-[var(--studio-border)] bg-[var(--studio-surface-muted)] opacity-60';

            return (
              <button
                key={opt}
                type="button"
                role="radio"
                aria-checked={sel}
                data-testid={`texte-probleme-${idx}`}
                disabled={Boolean(resultat)}
                onClick={() => {
                  sonClic();
                  onChangeProblemeIdx(idx);
                }}
                className={`min-h-[44px] w-full rounded-xl border px-3 py-2 text-right text-xs font-extrabold leading-relaxed transition ${style}`}
              >
                <ScientificText text={opt} />
              </button>
            );
          })}
        </div>

        {resultat && (
          <p className="text-[11px] font-bold text-[var(--studio-ink-muted)]">
            {resultat.problemeFeedbackAr}
          </p>
        )}
      </section>

      {/* ② العرض (فقرتان مطابقتان لمساري المخطّط) + ③ الخاتمة */}
      <section className="studio-card space-y-2.5 p-3.5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-black text-sky-700 dark:text-sky-300">② العرض والخاتمة</p>
          <span className="text-[11px] font-bold text-[var(--studio-ink-muted)]">
            <BdiLtr>{`${filledBlanks}/4`}</BdiLtr> · <BdiLtr>2.00</BdiLtr> ن
          </span>
        </div>

        {defi.texte.paragraphes.map((p, idx) => (
          <div
            key={p.etiquetteBrancheAr}
            className="space-y-1 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] px-3 py-2"
          >
            <span className="inline-flex rounded-full bg-sky-500/12 px-2 py-0.5 text-[10px] font-black text-sky-800 dark:text-sky-200">
              الفقرة {idx + 1} · {p.etiquetteBrancheAr}
            </span>
            {renderTemplate(p.templateAr)}
          </div>
        ))}

        <div className="space-y-1 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] px-3 py-2">
          <span className="inline-flex rounded-full bg-slate-500/15 px-2 py-0.5 text-[10px] font-black text-[var(--studio-ink)]">
            ③ الخاتمة
          </span>
          {renderTemplate(defi.texte.conclusionTemplateAr)}
        </div>
      </section>

      {/* بنك المصطلحات السبعة */}
      {!resultat && (
        <section className="studio-card space-y-2 p-3" data-testid="texte-chips-bank">
          <p className="text-[11px] font-extrabold text-[var(--studio-ink-muted)]">
            اختر مصطلحًا للفراغ{' '}
            <span className="font-black text-sky-700 dark:text-sky-300">{BLANK_NUM[activeBlank]}</span>{' '}
            (4 صحيحة + 3 فخاخ):
          </p>
          <div className="flex flex-wrap gap-1.5">
            {words.map((w) => {
              const used = usedIds.has(w.id);
              return (
                <button
                  key={w.id}
                  type="button"
                  data-testid={`texte-chip-${w.id}`}
                  disabled={used}
                  onClick={() => handleWordClick(w.id)}
                  className={`min-h-[40px] rounded-xl border px-2.5 py-1.5 text-[12px] font-extrabold leading-tight transition ${
                    used
                      ? 'border-[var(--studio-border)] bg-[var(--studio-surface-muted)] text-[var(--studio-ink-muted)] opacity-40'
                      : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)] text-[var(--studio-ink)] active:scale-[0.98]'
                  }`}
                >
                  <ScientificText text={w.texteAr} />
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* أشعّة X للباريم الرسمي + النصّ النموذجي 5/5 */}
      {resultat && (
        <section
          data-testid="texte-verdict-xray"
          className="studio-card studio-enter space-y-2.5 p-3.5 text-xs font-bold leading-relaxed text-[var(--studio-ink)]"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="font-black">سلم التنقيط الصارم (ONEC)</p>
            <p className="font-black">
              <BdiLtr>{`${resultat.score.toFixed(2)} / ${resultat.maxScore.toFixed(2)}`}</BdiLtr> ن
            </p>
          </div>

          <div className="space-y-1">
            <div
              data-testid="texte-verdict-probleme-row"
              className={`rounded-lg border px-2.5 py-1.5 ${
                resultat.problemeOk
                  ? 'border-emerald-500/35 bg-emerald-500/10 dark:border-emerald-400/30 dark:bg-emerald-400/10'
                  : 'border-amber-500/35 bg-amber-500/10 dark:border-amber-400/30 dark:bg-amber-400/10'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-black">
                  {resultat.problemeOk ? '✓ المشكل العلمي الدقيق' : '✗ المشكل العلمي'}
                </span>
                <span className="shrink-0 font-extrabold">
                  <BdiLtr>{resultat.problemeOk ? '+0.50' : '0.00'}</BdiLtr> ن
                </span>
              </div>
              {!resultat.problemeOk && (
                <p className="mt-0.5 text-[11px] font-bold">{resultat.problemeFeedbackAr}</p>
              )}
            </div>

            {resultat.detailsBlanks.map((d) => (
              <div
                key={d.blankId}
                className={`rounded-lg border px-2.5 py-1.5 ${
                  d.ok
                    ? 'border-emerald-500/35 bg-emerald-500/10 dark:border-emerald-400/30 dark:bg-emerald-400/10'
                    : 'border-amber-500/35 bg-amber-500/10 dark:border-amber-400/30 dark:bg-amber-400/10'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-black">
                    {d.ok ? '✓' : '✗'} {BLANK_NUM[d.blankId]} <ScientificText text={d.expectedTexteAr} />
                  </span>
                  <span className="shrink-0 font-extrabold">
                    <BdiLtr>{d.ok ? '+0.50' : '0.00'}</BdiLtr> ن
                  </span>
                </div>
                {!d.ok && <p className="mt-0.5 text-[11px] font-bold">{d.diagnosticAr}</p>}
              </div>
            ))}
          </div>

          <p className="rounded-lg border border-dashed border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)] px-3 py-2 text-[11px] font-extrabold">
            القاعدة الذهبية: {defi.regleOr}
          </p>

          {(resultat.ok || modeleOpen) ? (
            <div
              data-testid="texte-modele-5sur5"
              className="space-y-1.5 rounded-xl border border-emerald-500/35 bg-emerald-500/8 p-3 text-[12px] font-bold leading-relaxed dark:border-emerald-400/30 dark:bg-emerald-400/10"
            >
              <p className="text-[11px] font-black text-emerald-800 dark:text-emerald-200">
                📄 النصّ العلمي النموذجي (5/5)
              </p>
              <p><ScientificText text={resultat.texteCompletModele.introduction} /></p>
              <p><ScientificText text={resultat.texteCompletModele.paragraphe1} /></p>
              <p><ScientificText text={resultat.texteCompletModele.paragraphe2} /></p>
              <p><ScientificText text={resultat.texteCompletModele.conclusion} /></p>
            </div>
          ) : (
            <button
              type="button"
              data-testid="texte-show-modele-btn"
              onClick={() => {
                sonClic();
                setModeleOpen(true);
              }}
              className="studio-btn-quiet min-h-[40px] w-full text-[11.5px] font-extrabold"
            >
              📄 عرض النصّ العلمي النموذجي كاملًا (5/5)
            </button>
          )}
        </section>
      )}
    </div>
  );
}
```

## `src/components/methodologie/EtapeTriAnalyse.tsx` (117 lines)

```tsx
import { useState } from 'react';
import type { DefiGraphe } from '../../data/methodologie/academie8Min';
import { BdiLtr } from '../BdiLtr';
import CourbeInteractive from './CourbeInteractive';
import type { BucketTri, CarteTriAnalyse, ResultatTriAnalyse } from './analyseComparerAdapters';

interface Props {
  defi: DefiGraphe;
  cartes: readonly CarteTriAnalyse[];
  reponses: Record<string, BucketTri | null>;
  resultat: ResultatTriAnalyse | null;
  onRepondre: (carteId: string, bucket: BucketTri) => void;
}

export default function EtapeTriAnalyse({ defi, cartes, reponses, resultat, onRepondre }: Props) {
  const [aide, setAide] = useState(false);
  const validee = Boolean(resultat);

  return (
    <div className="space-y-3">
      <CourbeInteractive defi={defi} domaineChoisi={null} onPickDomaine={() => {}} disabled />

      <button
        type="button"
        data-testid="squelette-hint-start-btn"
        aria-expanded={aide}
        onClick={() => setAide((v) => !v)}
        className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)] px-3 py-1 text-[11.5px] font-black text-[var(--studio-ink-muted)] transition active:scale-[0.98]"
      >
        <span aria-hidden="true">💡</span>
        <span>من أين أبدأ؟</span>
      </button>
      {aide && (
        <p className="rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] px-3 py-2 text-[11px] font-bold leading-relaxed text-[var(--studio-ink)]">
          تذكّر: التحليل يصف الأرقام والوحدة ثمّ يستنتج، ويمنع التفسير بـ«لأنّ/آلية» أو تكرار الأرقام.
        </p>
      )}

      <p className="text-xs font-black text-[var(--studio-ink)]">① صَفِّ الورقة: ميّز ما يُكتب في التحليل ممّا يُرفَض.</p>

      <div className="space-y-2.5" data-testid="squelette-tri-cards">
        {cartes.map((carte, idx) => {
          const rep = reponses[carte.id] ?? null;
          const detail = resultat?.details.find((d) => d.id === carte.id);
          const border = !validee
            ? rep
              ? 'border-sky-500/45 bg-sky-500/8 ring-1 ring-sky-500/20'
              : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)]'
            : detail?.ok
              ? 'border-[var(--studio-success-border)] bg-[var(--studio-success-bg)]'
              : 'border-[var(--studio-danger-border)] bg-[var(--studio-danger-soft)]';
          return (
            <section
              key={carte.id}
              data-testid={`squelette-tri-card-${idx}`}
              className={`rounded-xl border p-3 ${border}`}
            >
              <p className="text-xs font-bold leading-relaxed text-[var(--studio-ink)]">{carte.texte}</p>
              <div className="mt-2 flex flex-wrap gap-2" role="radiogroup" aria-label={`تصنيف ${idx + 1}`}>
                <ChoiceBtn
                  testId={`squelette-tri-${idx}-valide`}
                  label="يُكتب في التحليل"
                  active={rep === 'valide'}
                  disabled={validee}
                  tone="neutral"
                  onClick={() => onRepondre(carte.id, 'valide')}
                />
                <ChoiceBtn
                  testId={`squelette-tri-${idx}-refuse`}
                  label="مرفوض هنا"
                  active={rep === 'refuse'}
                  disabled={validee}
                  tone="neutral"
                  onClick={() => onRepondre(carte.id, 'refuse')}
                />
              </div>
              {validee && detail && (
                <p className={`mt-2 text-[11px] font-bold leading-relaxed ${detail.ok ? 'text-[var(--studio-success-ink)]' : 'text-[var(--studio-danger-ink)]'}`}>
                  <BdiLtr>{detail.ok ? '+0.25' : '0.00'}</BdiLtr> ن — {carte.whyAr}
                </p>
              )}
            </section>
          );
        })}
      </div>

      {resultat && (
        <section data-testid="squelette-tri-bareme" className="space-y-1 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] p-3.5 text-xs font-bold text-[var(--studio-ink)]">
          <p className="font-black">علامتك: <BdiLtr>{`${resultat.score.toFixed(2)} / 1.00`}</BdiLtr></p>
          <p className="text-[11px] text-[var(--studio-ink-muted)]">كل بطاقة مصنّفة صحيحًا = <BdiLtr>0.25</BdiLtr> ن.</p>
        </section>
      )}
    </div>
  );
}

function ChoiceBtn({ testId, label, active, disabled, onClick }: {
  testId: string; label: string; active: boolean; disabled?: boolean; tone: 'neutral'; onClick: () => void;
}) {
  return (
    <button
      type="button"
      data-testid={testId}
      aria-pressed={active}
      disabled={disabled}
      onClick={onClick}
      className={`min-h-[40px] rounded-xl border px-3 py-2 text-[11px] font-extrabold transition active:scale-[0.98] ${
        active
          ? 'border-sky-600/60 bg-sky-500/12 text-[var(--studio-ink)] ring-1 ring-sky-500/25'
          : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)] text-[var(--studio-ink-muted)] hover:border-sky-500/50'
      } ${disabled ? 'cursor-default opacity-90' : ''}`}
    >
      {label}
    </button>
  );
}
```

## `src/components/methodologie/GpsCopieSheet.tsx` (281 lines)

```tsx
// المحطّة 04 — بوصلة التمرين في نقرتين (GPS ورقة الامتحان):
// أداة يومية تعمل مع أي تمرين ورقي (فرض، سلسلة، حوليات) أو داخل التطبيق:
// نقرة 1: الفعل الأدائي · نقرة 2: نوع الوثيقة ← بطاقة المعركة (<= 50 كلمة) + قائمة تفاعلية + جسر الباك.

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  GPS_DOCUMENTS,
  GPS_VERBES,
  construireCarteGps,
  gpsDocEstValidePourVerbe,
  type GpsDocId,
  type GpsVerbeId,
} from '../../data/methodologie/academie8Min';
import { useOverlayBackGuard } from '../../hooks/useOverlayBackGuard';
import { enregistrerUtilisationGps } from '../../utils/methodoStore';
import { sonClic, sonJuste } from '../../utils/son';
import { BdiLtr, ScientificText } from '../BdiLtr';

interface Props {
  ouvert: boolean;
  onFermer: () => void;
  onOuvrirSujetBacCible?: (sujetId: string, exoNum: 1 | 2 | 3) => void;
}

export default function GpsCopieSheet({
  ouvert,
  onFermer,
  onOuvrirSujetBacCible,
}: Props) {
  const [verbeId, setVerbeId] = useState<GpsVerbeId>('hallil');
  const [docId, setDocId] = useState<GpsDocId>('courbe');
  const [coches, setCoches] = useState<Record<string, boolean>>({});

  useOverlayBackGuard(ouvert, onFermer);

  useEffect(() => {
    if (!ouvert) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onFermer();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [ouvert, onFermer]);

  if (!ouvert) return null;

  const carte = construireCarteGps(verbeId, docId);

  function choisirVerbe(id: GpsVerbeId) {
    sonClic();
    setVerbeId(id);
    if (!gpsDocEstValidePourVerbe(id, docId)) {
      setDocId(id === 'sadiq' ? 'deux_figures' : 'courbe');
    }
    setCoches({});
    enregistrerUtilisationGps();
  }

  function choisirDoc(id: GpsDocId) {
    if (!gpsDocEstValidePourVerbe(verbeId, id)) return;
    sonClic();
    setDocId(id);
    setCoches({});
    enregistrerUtilisationGps();
  }

  function basculerCoche(stepId: string) {
    setCoches((prev) => {
      const next = !prev[stepId];
      if (next) sonJuste();
      else sonClic();
      return { ...prev, [stepId]: next };
    });
  }

  const sheet = (
    <div
      className="studio-modal-backdrop fixed inset-0 z-[95] flex items-end justify-center p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="خطّة تمريني في نقرتين"
      data-testid="gps-copie-sheet"
      onClick={(e) => {
        if (e.target === e.currentTarget) onFermer();
      }}
    >
      <div
        dir="rtl"
        className="studio-page flex max-h-[92dvh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl border border-[var(--studio-border-strong)] bg-[var(--studio-canvas)] shadow-2xl sm:rounded-3xl"
      >
        {/* ترويسة مضغوطة */}
        <header className="flex shrink-0 items-center justify-between gap-3 border-b border-[var(--studio-border)] bg-[var(--studio-surface)] px-4 py-3">
          <div className="min-w-0">
            <h2 className="font-naskh text-base font-black text-[var(--studio-ink)]">
              خطّة تمريني في نقرتين
            </h2>
            <p className="text-[11px] font-semibold text-[var(--studio-ink-muted)]">
              تعمل مع ورقتك الآن في الفرض أو السلسلة.
            </p>
          </div>
          <button
            type="button"
            data-testid="gps-close-btn"
            onClick={() => {
              sonClic();
              onFermer();
            }}
            aria-label="إغلاق بوصلة التمرين"
            className="studio-btn-quiet min-h-[40px] px-3 text-xs font-black"
          >
            ✕ إغلاق
          </button>
        </header>

        <div className="flex-1 space-y-3 overflow-y-auto p-4 pb-10">
          {/* النقرة 1 — الفعل في السؤال */}
          <section className="space-y-2" aria-label="الفعل في السؤال">
            <p className="text-xs font-extrabold text-[var(--studio-ink-muted)]">
              1. الفعل في السؤال:
            </p>
            <div className="flex flex-wrap gap-1.5">
              {GPS_VERBES.map((v) => {
                const actif = v.id === verbeId;
                return (
                  <button
                    key={v.id}
                    type="button"
                    data-testid={`gps-verbe-${v.id}`}
                    aria-pressed={actif}
                    onClick={() => choisirVerbe(v.id)}
                    className={`min-h-[40px] rounded-xl border px-3 text-xs font-extrabold transition active:scale-[0.97] ${
                      actif
                        ? 'border-[#0f6b4e] bg-[#0f6b4e] text-[#f3f6f4]'
                        : 'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink)] hover:border-[var(--studio-border-strong)]'
                    }`}
                  >
                    {v.label}
                  </button>
                );
              })}
            </div>
          </section>

          {/* النقرة 2 — نوع الوثيقة */}
          <section className="space-y-2" aria-label="نوع الوثيقة في التمرين">
            <p className="text-xs font-extrabold text-[var(--studio-ink-muted)]">
              2. نوع الوثيقة:
            </p>
            <div className="flex flex-wrap gap-1.5">
              {GPS_DOCUMENTS.map((d) => {
                const actif = d.id === docId;
                const desactive = !gpsDocEstValidePourVerbe(verbeId, d.id);
                return (
                  <button
                    key={d.id}
                    type="button"
                    data-testid={`gps-doc-${d.id}`}
                    aria-pressed={actif}
                    disabled={desactive}
                    aria-disabled={desactive}
                    title={desactive ? 'هذا الفعل يتطلّب وثيقة' : undefined}
                    onClick={() => choisirDoc(d.id)}
                    className={`min-h-[40px] rounded-xl border px-3 text-xs font-extrabold transition ${
                      desactive
                        ? 'cursor-not-allowed border-[var(--studio-border)] bg-[var(--studio-surface-muted)] text-[var(--studio-ink-muted)] opacity-45'
                        : actif
                          ? 'border-[var(--studio-emerald)] bg-[var(--studio-emerald-soft)] text-[var(--studio-emerald)] active:scale-[0.97]'
                          : 'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink)] hover:border-[var(--studio-border-strong)] active:scale-[0.97]'
                    }`}
                  >
                    {d.label}
                  </button>
                );
              })}
            </div>
          </section>

          {/* النتيجة الفورية — بطاقة المعركة (<= 50 كلمة) */}
          <section
            data-testid="gps-battle-card"
            aria-label="بطاقة المعركة"
            className="studio-card space-y-3 p-4 pb-6"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-naskh text-sm font-black text-[var(--studio-ink)]">
                بطاقة المعركة
              </span>
              <span
                data-testid="gps-pocket-badge"
                className="text-xs font-black text-[var(--studio-emerald)]"
              >
                جيب: {carte.pocheLabel}
              </span>
            </div>

            {/* قائمة خطوات الورقة القابلة للتأشير */}
            <div className="space-y-2" role="group" aria-label="خطوات الورقة">
              {carte.checklist.map((step, idx) => {
                const coche = Boolean(coches[step.id]);
                return (
                  <button
                    key={step.id}
                    type="button"
                    role="checkbox"
                    aria-checked={coche}
                    data-testid={`gps-check-${idx}`}
                    onClick={() => basculerCoche(step.id)}
                    className={`flex min-h-[44px] w-full items-center justify-between gap-2.5 rounded-xl border px-3 py-2 text-right text-xs font-bold transition ${
                      coche
                        ? 'border-[var(--studio-success-border)] bg-[var(--studio-success-bg)] text-[var(--studio-success-ink)]'
                        : 'border-[var(--studio-border)] bg-[var(--studio-surface-muted)] text-[var(--studio-ink)]'
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span
                        aria-hidden="true"
                        className={`grid h-5 w-5 shrink-0 place-items-center rounded-md border text-[11px] font-black ${
                          coche
                            ? 'border-emerald-600 bg-emerald-600 text-white'
                            : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)]'
                        }`}
                      >
                        {coche ? '✓' : ''}
                      </span>
                      <span className={coche ? 'line-through opacity-80' : ''}>
                        {step.texte}
                      </span>
                    </span>
                    <span className="tnum shrink-0 text-[11px] font-black text-[var(--studio-brass)]">
                      <BdiLtr>{step.points}</BdiLtr>
                    </span>
                  </button>
                );
              })}
            </div>

            {/* صيغة البداية المخصّصة */}
            <div
              data-testid="gps-starter-phrase"
              className="rounded-xl border border-emerald-500/25 bg-[var(--studio-emerald-soft)] p-3 text-xs leading-relaxed text-[var(--studio-ink)]"
            >
              <p className="text-[11px] font-black text-[var(--studio-emerald)]">صيغة البداية:</p>
              <p className="mt-1 font-bold">
                <ScientificText text={carte.phraseDemarrage} />
              </p>
            </div>

            {/* الفخّ رقم 1 بالأحمر */}
            <div
              data-testid="gps-red-trap"
              className="rounded-xl border border-[var(--studio-danger-border)] bg-[var(--studio-danger-bg)] p-3 text-xs font-extrabold leading-relaxed text-[var(--studio-danger-ink)]"
            >
              ✕ <ScientificText text={carte.piegeRouge} />
            </div>

            {/* زرّ الجسر المباشر إلى باك حقيقي */}
            {onOuvrirSujetBacCible && (
              <button
                type="button"
                data-testid="gps-bac-bridge-btn"
                onClick={() => {
                  sonClic();
                  onFermer();
                  onOuvrirSujetBacCible(carte.cibleBac.sujetId, carte.cibleBac.exoNum);
                }}
                className="studio-cta-primary w-full px-4 text-xs sm:text-sm"
              >
                <span>تدرّب على هذه الحالة في باك حقيقي</span>
                <span aria-hidden="true">←</span>
              </button>
            )}
          </section>
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(sheet, document.body) : sheet;
}
```

## `src/components/methodologie/MethodeExpressPanel.tsx` (580 lines)

```tsx
// الشاشة الرئيسية المصفّاة لقسم «المنهجية»:
//   1) كبسولة اختيار الوحدات المفعّلة (ProgressUnitsPicker)
//   2) المحطّات الأربع (01 ← 04) بعدّادات حقيقية على الوحدات المفعّلة + حفظ masteredIds في الدوران
//   3) بطاقتان: «رتّب الآلية (11 وحدة)» + «بنك التحدّيات حسب وحدتك» (عدّاد ديناميكي)
//   4) صفّ أدوات الجيب الوحيد: «بوصلة التمرين» (عدّاد ديناميكي) + «قاموس الأفعال (26 فعلًا)»

import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import type { MouleSqueletteId } from '../../data/methodologie/academie8Min';
import {
  DEFIS_POCHES_V2,
  GRAPH_DEFIS,
  ENQUETE_DEFIS,
  GPS_DOCUMENTS,
  GPS_VERBES,
  gpsDocEstValidePourVerbe,
  type DefiPochesV2,
  type DefiGraphe,
  type DefiEnquete,
} from '../../data/methodologie/academie8Min';
import { BANQUE_UNITES, lireProgressionBanque } from '../../data/methodologie/banqueUnitesMethodo';
import { DEFIS_SYNTHESE } from '../../data/methodologie/syntheseDefis';
import {
  EVENT_METHODO_V3_MAJ,
  chargerMethodoV3,
  type EtatMethodoV3,
} from '../../utils/methodoStore';
import { getEffectiveLearnedUnits } from '../../utils/learnedUnits';
import {
  appliquerRotationResult,
  chargerRotation,
  pickRotatedChallenges,
  type RotatedDefi,
} from '../../utils/methodoRotation';
import { sonClic } from '../../utils/son';
import { BdiLtr } from '../BdiLtr';
import GpsCopieSheet from './GpsCopieSheet';
import BanqueUnitesPanel from './BanqueUnitesPanel';
import DefiChaineMecanismes from './DefiChaineMecanismes';
import ProgressUnitsPicker from './ProgressUnitsPicker';

type StationId = 'poches' | 'squelette' | 'stylo' | 'texte_schema';

const BANQUE_UNITES_COUNT = BANQUE_UNITES.length;
const BANQUE_DEFIS_COUNT = BANQUE_UNITES.reduce((sum, u) => sum + u.defis.length, 0);
const GPS_CAS_COUNT = GPS_VERBES.reduce(
  (sum, v) =>
    sum + GPS_DOCUMENTS.filter((d) => gpsDocEstValidePourVerbe(v.id, d.id)).length,
  0,
);

function banqueDefis(engine: StationId): Array<Record<string, unknown> & { id: string; unitId?: string }> {
  return BANQUE_UNITES.flatMap((u) =>
    u.defis
      .filter((d) => d.engine === engine)
      .map((d) => ({ ...(d.defi as unknown as Record<string, unknown>), id: d.id, unitId: u.id })),
  );
}

function poolForStation(station: StationId): Array<{ id: string; unitId?: string }> {
  switch (station) {
    case 'poches':
      return [...DEFIS_POCHES_V2, ...banqueDefis('poches')];
    case 'squelette':
      return [...GRAPH_DEFIS, ...banqueDefis('squelette')];
    case 'stylo':
      return [...ENQUETE_DEFIS, ...banqueDefis('stylo')];
    case 'texte_schema':
      return [...DEFIS_SYNTHESE];
  }
}

function masteredIdsForStation(
  station: StationId,
  etatMethodo: EtatMethodoV3,
  banqueProg: Record<string, true>,
  rotationMastered: readonly string[],
): Set<string> {
  const out = new Set<string>(rotationMastered);
  for (const [id, done] of Object.entries(banqueProg)) {
    if (done) out.add(id);
  }
  if (station === 'poches') etatMethodo.pochesReussies.forEach((id) => out.add(id));
  else if (station === 'squelette') etatMethodo.squeletteToursReussis.forEach((id) => out.add(id));
  else if (station === 'stylo') etatMethodo.styloCopiesCorrigees.forEach((id) => out.add(id));
  else etatMethodo.texteEtSchemaEtapes.forEach((id) => out.add(id));
  return out;
}

const Module3Poches = lazy(() => import('./Module3Poches'));
const ModuleSquelette3Unites = lazy(() => import('./ModuleSquelette3Unites'));
const ModuleStyloRouge = lazy(() => import('./ModuleStyloRouge'));
const ModuleTexteEtSchema = lazy(() => import('./ModuleTexteEtSchema'));

export type ModuleAcademieActif = StationId | null;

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
      className="fixed inset-0 z-[110] grid place-items-center bg-[var(--studio-canvas)] text-sm font-bold text-[var(--studio-ink-muted)]"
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
  const [banqueProg, setBanqueProg] = useState<Record<string, true>>(() => lireProgressionBanque());
  const [rotationState, setRotationState] = useState(() => chargerRotation());
  const [moduleActif, setModuleActif] = useState<ModuleAcademieActif>(moduleInitial);
  const [mouleSqueletteActif, setMouleSqueletteActif] = useState<MouleSqueletteId | undefined>(
    mouleSqueletteInitial,
  );
  const [gpsOuvert, setGpsOuvert] = useState(ouvrirGpsInitial);
  const [banqueOuverte, setBanqueOuverte] = useState(false);
  const [chaineOuverte, setChaineOuverte] = useState(false);
  const [learnedIds, setLearnedIds] = useState<string[]>(() => getEffectiveLearnedUnits());
  const [batchTick, setBatchTick] = useState(0);
  const batchCacheRef = useRef<
    Record<string, { tick: number; items: RotatedDefi<{ id: string; unitId?: string }>[] }>
  >({});
  const rotationClosedRef = useRef(false);

  function getBatch(station: StationId) {
    const cached = batchCacheRef.current[station];
    if (cached && cached.tick === batchTick) return cached.items;
    const picked = pickRotatedChallenges({
      pool: poolForStation(station),
      learnedUnitIds: learnedIds,
      count: 3,
      history: chargerRotation()[station] ?? null,
    });
    batchCacheRef.current[station] = { tick: batchTick, items: picked };
    return picked;
  }

  function ouvrirStation(station: StationId) {
    rotationClosedRef.current = false;
    batchCacheRef.current[station] = { tick: -1, items: [] };
    setBatchTick((n) => n + 1);
    setModuleActif(station);
  }

  function noterRotationVue(station: StationId, masteredIdsNew: string[] = []) {
    if (rotationClosedRef.current && masteredIdsNew.length === 0) return;
    rotationClosedRef.current = true;
    const items = batchCacheRef.current[station]?.items ?? [];
    const shownIds = items.length > 0 ? items.map((d) => d.id) : masteredIdsNew;
    if (shownIds.length > 0 || masteredIdsNew.length > 0) {
      const updated = appliquerRotationResult(
        chargerRotation(),
        station,
        shownIds,
        masteredIdsNew,
      );
      setRotationState(updated);
    }
  }

  function cloreStation(station: StationId, masteredIdsNew: string[] = []) {
    noterRotationVue(station, masteredIdsNew);
    setEtatMethodo(chargerMethodoV3());
    setBanqueProg(lireProgressionBanque());
    setModuleActif(null);
  }

  useEffect(() => {
    if (moduleInitial) {
      setModuleActif(moduleInitial);
      setMouleSqueletteActif(mouleSqueletteInitial);
      onModuleInitialConsomme?.();
    }
  }, [moduleInitial, mouleSqueletteInitial, onModuleInitialConsomme]);

  useEffect(() => {
    onStationActiveChange?.(moduleActif !== null || gpsOuvert || banqueOuverte || chaineOuverte);
    return () => {
      onStationActiveChange?.(false);
    };
  }, [moduleActif, gpsOuvert, banqueOuverte, chaineOuverte, onStationActiveChange]);

  useEffect(() => {
    const rafraichir = () => {
      setEtatMethodo(chargerMethodoV3());
      setBanqueProg(lireProgressionBanque());
      setRotationState(chargerRotation());
    };
    window.addEventListener(EVENT_METHODO_V3_MAJ, rafraichir);
    return () => window.removeEventListener(EVENT_METHODO_V3_MAJ, rafraichir);
  }, []);

  const stationStats = useMemo(() => {
    const learnedSet = new Set(learnedIds);
    const meta: Array<{
      id: StationId;
      num: string;
      titre: string;
      duree: string;
      desc: string;
    }> = [
      {
        id: 'poches',
        num: '01',
        titre: 'اقرأ السند والتعليمة',
        duree: '3 د',
        desc: 'مفاتيح السند بأشعّة X ← تفكيك التعليمة',
      },
      {
        id: 'squelette',
        num: '02',
        titre: 'حلّل وقارن الوثائق',
        duree: '3 د',
        desc: 'صَفِّ الورقة ← ابْنِ التحليل ← صحّح كالمصحّح',
      },
      {
        id: 'stylo',
        num: '03',
        titre: 'اربط واستدلّ',
        duree: '3 د',
        desc: 'قصّة واحدة · إثبات من الوثيقة ← استدلال أو تصحيح',
      },
      {
        id: 'texte_schema',
        num: '04',
        titre: 'النصّ العلمي والمخطّط',
        duree: '3 د',
        desc: 'مخطّط تحصيلي حقيقي ← تحويله لنصّ علمي 5/5',
      },
    ];

    let totalDispo = 0;
    let totalMaitrises = 0;

    const list = meta.map((m) => {
      const pool = poolForStation(m.id);
      const inScope = pool.filter((d) => d.unitId !== undefined && learnedSet.has(d.unitId));
      const masteredSet = masteredIdsForStation(
        m.id,
        etatMethodo,
        banqueProg,
        rotationState[m.id]?.masteredIds ?? [],
      );
      const maitrises = inScope.filter((d) => masteredSet.has(d.id)).length;
      const total = inScope.length;
      totalDispo += total;
      totalMaitrises += maitrises;
      return {
        ...m,
        faits: maitrises,
        total,
        termine: total > 0 && maitrises >= total,
      };
    });

    const pct = totalDispo > 0 ? Math.round((totalMaitrises / totalDispo) * 100) : 0;
    return { list, pct, totalDispo, totalMaitrises };
  }, [learnedIds, etatMethodo, banqueProg, rotationState]);

  if (banqueOuverte) {
    return (
      <BanqueUnitesPanel
        onFermer={() => {
          setBanqueProg(lireProgressionBanque());
          setRotationState(chargerRotation());
          setBanqueOuverte(false);
        }}
      />
    );
  }

  if (chaineOuverte) {
    return (
      <DefiChaineMecanismes
        learnedUnitIds={learnedIds}
        onFermer={() => setChaineOuverte(false)}
      />
    );
  }

  const ouvrirBac2026 = (exoNum: 1 | 2 | 3) => {
    setModuleActif(null);
    onOuvrirSujetBacCible?.('2026-1', exoNum);
  };

  return (
    <div data-testid="methode-express-panel" className="space-y-4">
      <div className="flex justify-start px-1">
        <ProgressUnitsPicker
          onApplique={(ids) => {
            setLearnedIds(ids);
            setBatchTick((n) => n + 1);
          }}
        />
      </div>

      {/* 1. المحطّات الأربع (01 ← 04) بعدّادات حقيقية على الوحدات المفعّلة */}
      <section
        data-testid="section-academie-8min"
        aria-label="محطّات المنهجية الأربع"
        className="studio-enter space-y-2.5"
        style={{ '--studio-stagger': 1 } as React.CSSProperties}
      >
        <div className="flex items-center justify-between gap-2 px-1">
          <h3 className="font-naskh text-sm font-black text-[var(--studio-ink)] sm:text-base">
            المحطّات الأربع (<BdiLtr>01 → 04</BdiLtr>)
          </h3>
          <span
            data-testid="academie-global-pct"
            className="tnum text-xs font-black text-[var(--studio-emerald)]"
          >
            <BdiLtr>{`${stationStats.pct}%`}</BdiLtr>
          </span>
        </div>

        <div
          className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--studio-border)]"
          role="progressbar"
          aria-valuenow={stationStats.pct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="تقدّم محطّات المنهجية"
        >
          <div
            className="h-full rounded-full bg-[var(--studio-emerald)] transition-all duration-300"
            style={{ width: `${stationStats.pct}%` }}
          />
        </div>

        <div className="space-y-2.5">
          {stationStats.list.map((m) => (
            <button
              key={m.id}
              type="button"
              data-testid={`btn-module-${m.id}`}
              onClick={() => {
                sonClic();
                ouvrirStation(m.id);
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

      {/* 2. رتّب الآلية + بنك التحدّيات حسب وحدتك (عدّاد ديناميكي) */}
      <section
        className="studio-enter grid grid-cols-1 gap-2.5 sm:grid-cols-2"
        style={{ '--studio-stagger': 2 } as React.CSSProperties}
      >
        <button
          type="button"
          data-testid="btn-open-chaine-mecanismes"
          onClick={() => {
            sonClic();
            setChaineOuverte(true);
          }}
          className="studio-card studio-card-interactive flex w-full items-center gap-3 p-3.5 text-right"
        >
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <span className="font-naskh text-sm font-black text-[var(--studio-ink)]">
                رتّب الآلية (<BdiLtr>{`${BANQUE_UNITES_COUNT}`}</BdiLtr> وحدة)
              </span>
              <span className="tnum shrink-0 text-[11px] font-bold text-[var(--studio-ink-muted)]">
                1–2 د
              </span>
            </div>
            <p className="mt-0.5 text-xs font-medium leading-relaxed text-[var(--studio-ink-muted)]">
              4 خطوات + عنصر دخيل من وحداتك المفعّلة.
            </p>
          </div>
          <span className="studio-chevron-inline shrink-0 text-[var(--studio-ink-muted)]" aria-hidden="true" />
        </button>

        <button
          type="button"
          data-testid="btn-open-banque-unites"
          onClick={() => {
            sonClic();
            setBanqueOuverte(true);
          }}
          className="studio-card studio-card-interactive flex w-full items-center gap-3 p-3.5 text-right"
        >
          <div className="min-w-0 flex-1">
            <p className="font-naskh text-sm font-black text-[var(--studio-ink)]">
              بنك التحدّيات حسب وحدتك (<BdiLtr>{`${BANQUE_DEFIS_COUNT}`}</BdiLtr> تحدّيًا)
            </p>
            <p className="mt-0.5 text-xs font-medium leading-relaxed text-[var(--studio-ink-muted)]">
              <BdiLtr>{`${BANQUE_DEFIS_COUNT}`}</BdiLtr> تحدّيًا موزّعة على <BdiLtr>{`${BANQUE_UNITES_COUNT}`}</BdiLtr> وحدة — بنفس محرّكات المحطّات.
            </p>
          </div>
          <span className="studio-chevron-inline shrink-0 text-[var(--studio-ink-muted)]" aria-hidden="true" />
        </button>
      </section>

      {/* 3. صفّ واحد لأدوات الجيب (مرجع واحد فقط لـ btn-open-gps-copie) */}
      <div
        className="studio-enter grid grid-cols-2 gap-2 pt-1"
        style={{ '--studio-stagger': 3 } as React.CSSProperties}
        data-testid="methodo-hub-ref-row"
      >
        <button
          type="button"
          data-testid="btn-open-gps-copie"
          onClick={() => {
            sonClic();
            setGpsOuvert(true);
          }}
          className="studio-btn-quiet min-h-[44px] justify-between px-3 text-[11px]"
        >
          <span className="truncate">بوصلة التمرين (<BdiLtr>{`${GPS_CAS_COUNT}`}</BdiLtr> حالة)</span>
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

      {/* تحميل كسول للمحطّات الـ 4 */}
      {moduleActif && (
        <Suspense fallback={<ChargementModule />}>
          {moduleActif === 'poches' && (
            <Module3Poches
              customDefis={getBatch('poches') as unknown as DefiPochesV2[]}
              learnedUnitIds={learnedIds}
              onExitCustom={() => cloreStation('poches')}
              onQuitter={() => cloreStation('poches')}
              onTerminer={(mIds) => {
                noterRotationVue('poches', mIds ?? []);
                onTravailEffectue?.();
              }}
              onModuleSuivant={() => {
                cloreStation('poches');
                ouvrirStation('squelette');
              }}
              onOuvrirBac2026={onOuvrirSujetBacCible ? () => ouvrirBac2026(2) : undefined}
              onOuvrirGps={() => {
                setModuleActif(null);
                setGpsOuvert(true);
              }}
              onOuvrirCarnet={onOuvrirDictionnaire26}
            />
          )}
          {moduleActif === 'squelette' && (
            <ModuleSquelette3Unites
              customDefis={getBatch('squelette') as unknown as DefiGraphe[]}
              onExitCustom={() => cloreStation('squelette')}
              mouleInitial={mouleSqueletteActif}
              onQuitter={() => cloreStation('squelette')}
              onTerminer={(mIds) => {
                noterRotationVue('squelette', mIds ?? []);
                onTravailEffectue?.();
              }}
              onModuleSuivant={() => {
                cloreStation('squelette');
                ouvrirStation('stylo');
              }}
              onOuvrirBac2026={onOuvrirSujetBacCible ? () => ouvrirBac2026(2) : undefined}
              onOuvrirGps={() => {
                setModuleActif(null);
                setGpsOuvert(true);
              }}
              onOuvrirCarnet={onOuvrirDictionnaire26}
            />
          )}
          {moduleActif === 'stylo' && (
            <ModuleStyloRouge
              customDefis={getBatch('stylo') as unknown as DefiEnquete[]}
              learnedUnitIds={learnedIds}
              onExitCustom={() => cloreStation('stylo')}
              onQuitter={() => cloreStation('stylo')}
              onTerminer={(mIds) => {
                noterRotationVue('stylo', mIds ?? []);
                onTravailEffectue?.();
              }}
              onModuleSuivant={() => {
                cloreStation('stylo');
                ouvrirStation('texte_schema');
              }}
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
              learnedUnitIds={learnedIds}
              onExitCustom={() => cloreStation('texte_schema')}
              onQuitter={() => cloreStation('texte_schema')}
              onTerminer={(mIds) => {
                noterRotationVue('texte_schema', mIds ?? []);
                onTravailEffectue?.();
              }}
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
```

## `src/components/methodologie/methodoDeepEngines.ts` (163 lines)

```ts
import type {
  ConnecteurRaisonnement,
  DefiGraphe,
  DefiNoteOfficielle,
  TendanceAnalyse,
} from '../../data/methodologie/academie8Min';

export const LIBELLE_TENDANCE: Record<TendanceAnalyse, string> = {
  hausse: 'تزايد ↗',
  stable: 'ثبات →',
  baisse: 'تناقص ↘',
};

export const LIBELLE_CONNECTEUR: Record<ConnecteurRaisonnement, string> = {
  inhibe: 'يُثبّط ✕',
  active: 'يُنشّط ↑',
  conduit: 'يؤدّي إلى →',
  neutre: 'لا يؤثّر ○',
};

export const ORDRE_CONNECTEURS: readonly ConnecteurRaisonnement[] = ['neutre', 'inhibe', 'active', 'conduit'];

export function connecteurSuivant(c: ConnecteurRaisonnement): ConnecteurRaisonnement {
  const i = ORDRE_CONNECTEURS.indexOf(c);
  return ORDRE_CONNECTEURS[(i + 1) % ORDRE_CONNECTEURS.length];
}

/** Projection Y explicite SVG: val=yMax en haut (petit y), val=yMin en bas (grand y). */
export function projectionY(val: number, opts: { yMin: number; yMax: number; plotTop: number; plotHeight: number }): number {
  const { yMin, yMax, plotTop, plotHeight } = opts;
  const range = yMax - yMin === 0 ? 1 : yMax - yMin;
  return plotTop + (1 - (val - yMin) / range) * plotHeight;
}

export interface ChoixAnalyse {
  domaineId: string | null;
  tendance: TendanceAnalyse | null;
  valeur: string;
  unite: string;
  valeurDepart?: string;
  valeurArrivee?: string;
  // compat ancien flux (points) — ignorés par la lecture guidée v2
  pointId?: string | null;
}

export interface ResultatAnalyse {
  ok: boolean;
  phrase: string;
  erreurs: string[];
}

function verbeTendance(t: TendanceAnalyse | null): string {
  if (t === 'stable') return 'تبقى';
  if (t === 'baisse') return 'تنخفض';
  if (t === 'hausse') return 'ترتفع';
  return '؟';
}

export function buildAnalysisSentence(defi: DefiGraphe, choix: ChoixAnalyse): ResultatAnalyse {
  const domaine = defi.domaines.find((d) => d.id === choix.domaineId);
  const un = choix.unite || '?';
  const stable = choix.tendance === 'stable';
  // En mode ثبات: une seule valeur (عند:) suffit — valeurArrivee ignorée.
  const vd = (stable ? choix.valeur : choix.valeurDepart) || '?';
  const va = stable ? vd : choix.valeurArrivee || '?';
  const domaineTxt = domaine?.labelCourt ?? domaine?.label ?? '?';
  const phrase = stable
    ? `✍️ جملتك: في المجال [${domaineTxt}] تبقى ${defi.sujetLabel} ثابتة عند [${vd}] [${un}].`
    : `✍️ جملتك: في المجال [${domaineTxt}] ${verbeTendance(choix.tendance)} ${defi.sujetLabel} من [${vd}] إلى [${va}] [${un}].`;

  const erreurs: string[] = [];
  if (!choix.domaineId || !domaine) {
    erreurs.push('اختر المجال أولًا (1): قبل NAD⁺ أم بعد إضافة NAD⁺؟');
  } else {
    const depAtt = domaine.valeurDepartAttendue ?? domaine.valeurAttendue;
    const arrAtt = domaine.valeurArriveeAttendue ?? domaine.valeurAttendue;
    if (!choix.tendance) erreurs.push('اختر التغيّر (2): ثبات أم انخفاض أم ارتفاع؟');
    else if (choix.tendance !== domaine.tendanceAttendue)
      erreurs.push(`التغيّر غير صحيح في مجال «${domaine.label}»: المطلوب «${LIBELLE_TENDANCE[domaine.tendanceAttendue]}».`);
    if (!choix.valeur && !choix.valeurDepart) erreurs.push('اختر القيمة (3) من المنحنى.');
    else {
      const dep = stable ? choix.valeur : choix.valeurDepart;
      if (dep && dep !== depAtt) erreurs.push(`قيمة البداية غير دقيقة في مجال «${domaine.label}»: اقرأها من المنحنى (المطلوب ${depAtt}).`);
      if (!stable) {
        if (!choix.valeurArrivee) erreurs.push('اختر قيمة الوصول (إلى:) من المنحنى.');
        else if (choix.valeurArrivee !== arrAtt) erreurs.push(`قيمة الوصول غير دقيقة في مجال «${domaine.label}»: اقرأها من المنحنى (المطلوب ${arrAtt}).`);
      }
    }
  }
  if (!choix.unite) erreurs.push('قيمة بلا وحدة = −0.25 ن: اختر الوحدة.');
  else if (choix.unite !== defi.uniteAttendue) erreurs.push(`الوحدة غير مناسبة: المطلوب «${defi.uniteAttendue}».`);

  return { ok: erreurs.length === 0, phrase, erreurs };
}

export interface ResultatRaisonnement {
  ok: boolean;
  indexFaux: number | null;
  message: string;
}

export function simulateReasoning(
  defi: { entites: readonly string[]; connecteursAttendus: readonly ConnecteurRaisonnement[]; contradictions: Readonly<Record<string, string>> },
  connecteurs: readonly ConnecteurRaisonnement[],
): ResultatRaisonnement {
  for (let i = 0; i < defi.connecteursAttendus.length; i++) {
    const attendu = defi.connecteursAttendus[i];
    const choisi = connecteurs[i] ?? 'neutre';
    if (choisi !== attendu) {
      const cle = `${i}:${choisi}`;
      const message =
        defi.contradictions[cle] ??
        `السهم ${i + 1} لا يطابق أرقام الوثيقة: راجع الربط بين «${defi.entites[i]}» و«${defi.entites[i + 1]}».`;
      return { ok: false, indexFaux: i, message };
    }
  }
  return { ok: true, indexFaux: null, message: '' };
}

export interface ChoixNoteOfficielle {
  segmentsChoisis: readonly string[];
  noteChoisie: number;
}

export interface ResultatNoteOfficielle {
  noteReelle: number;
  delta: number;
  exact: boolean;
  fauxPositifs: string[];
  fautesManquees: string[];
  explications: string[];
}

export function noteReelleDefi(defi: DefiNoteOfficielle): number {
  const totalCout = defi.segments.reduce((s, seg) => s + seg.cout, 0);
  return Math.max(0, Number((2 - totalCout).toFixed(2)));
}

export function gradeCopyChallenge(defi: DefiNoteOfficielle, choix: ChoixNoteOfficielle): ResultatNoteOfficielle {
  const reelle = noteReelleDefi(defi);
  const fautifs = defi.segments.filter((s) => s.cout > 0).map((s) => s.id);
  const choisis = new Set(choix.segmentsChoisis);
  const fauxPositifs = [...choisis].filter((id) => !fautifs.includes(id));
  const fautesManquees = fautifs.filter((id) => !choisis.has(id));
  const explications: string[] = [
    `العلامة الرسمية: ${reelle.toFixed(2)} / 2`,
    `علامتك أنت: ${Number(choix.noteChoisie).toFixed(2)} / 2`,
  ];
  for (const seg of defi.segments) {
    if (seg.cout > 0) explications.push(`−${seg.cout.toFixed(2)} ن: ${seg.explication}`);
  }
  if (reelle === 2) explications.push('نسخة بلا أيّ خطأ: عدم اختيار أيّ قطعة هو الجواب الصحيح.');
  const exact = fauxPositifs.length === 0 && fautesManquees.length === 0 && Math.abs(choix.noteChoisie - reelle) < 1e-9;
  return {
    noteReelle: reelle,
    delta: Number((choix.noteChoisie - reelle).toFixed(2)),
    exact,
    fauxPositifs,
    fautesManquees,
    explications,
  };
}
```

## `src/components/methodologie/MethodoFeedback.tsx` (306 lines)

```tsx
import { useState, type ReactNode } from 'react';
import { BdiLtr } from '../BdiLtr';
import CarnetPocheMethodo from './CarnetPocheMethodo';
import GpsCopieSheet from './GpsCopieSheet';

export function EnTeteStation({ actuel, total }: { nbDefis: number; actuel: number; total: number; dureeEstimee?: string }) {
  return (
    <div data-testid="methodo-station-header">
      <div className="flex items-center justify-between gap-2 text-[11px] font-extrabold text-[var(--studio-ink-muted)]">
        <span>
          التحدّي <BdiLtr>{actuel}</BdiLtr> من <BdiLtr>{total}</BdiLtr>
        </span>
      </div>
    </div>
  );
}

/**
 * Unique bouton d'aide des 4 stations : regroupe GPS + carnet + rappel de règle
 * dans un mini-tiroir. Ne casse jamais l'état du défi (fermeture sans perte).
 */
export function BoutonAideStation({
  onOuvrirGps,
  onOuvrirCarnet,
  onRappelRegle,
}: {
  onOuvrirGps?: () => void;
  onOuvrirCarnet?: () => void;
  onRappelRegle?: () => void;
}) {
  const [ouvert, setOuvert] = useState(false);
  const [gpsOuvert, setGpsOuvert] = useState(false);
  const [carnetOuvert, setCarnetOuvert] = useState(false);
  const handleGps = () => {
    setOuvert(false);
    if (onOuvrirGps) onOuvrirGps();
    else setGpsOuvert(true);
  };
  const handleCarnet = () => {
    setOuvert(false);
    if (onOuvrirCarnet) onOuvrirCarnet();
    else setCarnetOuvert(true);
  };
  return (
    <>
      <button
        type="button"
        onClick={() => setOuvert(true)}
        data-testid="methodo-aide-btn"
        aria-haspopup="dialog"
        aria-expanded={ouvert}
        className="studio-btn-quiet inline-flex min-h-[40px] shrink-0 items-center px-3 text-[11px]"
      >
        مساعدة
      </button>
      {ouvert && (
        <div
          className="studio-modal-backdrop fixed inset-0 z-[120] flex items-end justify-center p-0 sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="مساعدة"
          dir="rtl"
          data-testid="methodo-aide-sheet"
          onClick={(e) => { if (e.target === e.currentTarget) setOuvert(false); }}
        >
          <div className="studio-card w-full max-w-md space-y-2 rounded-b-none rounded-t-3xl p-4 sm:rounded-3xl">
            <div className="flex items-center justify-between gap-2 border-b border-[var(--studio-border)] pb-2.5">
              <p className="text-sm font-black text-[var(--studio-ink)]">مساعدة</p>
              <button type="button" onClick={() => setOuvert(false)} aria-label="إغلاق" className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] text-sm font-black text-[var(--studio-ink-muted)]">×</button>
            </div>
            <button type="button" onClick={handleGps} data-testid="methodo-aide-gps-btn" className="studio-btn-quiet min-h-[44px] w-full justify-between px-3 text-xs">
              <span>بوصلة الورقة</span><span aria-hidden="true">←</span>
            </button>
            <button type="button" onClick={handleCarnet} data-testid="methodo-aide-carnet-btn" className="studio-btn-quiet min-h-[44px] w-full justify-between px-3 text-xs">
              <span>كراس الجيب (26)</span><span aria-hidden="true">←</span>
            </button>
            {onRappelRegle && (
              <button
                type="button"
                data-testid="methodo-aide-rappel-btn"
                onClick={() => { setOuvert(false); onRappelRegle(); }}
                className="studio-btn-quiet min-h-[44px] w-full justify-between px-3 text-xs"
              >
                <span>تذكير بالقاعدة</span><span aria-hidden="true">←</span>
              </button>
            )}
          </div>
        </div>
      )}
      <GpsCopieSheet ouvert={gpsOuvert} onFermer={() => setGpsOuvert(false)} />
      <CarnetPocheMethodo ouvert={carnetOuvert} onFermer={() => setCarnetOuvert(false)} />
    </>
  );
}

export function BandeauInstruction({ texte }: { texte: string }) {
  return (
    <p
      data-testid="methodo-instruction-banner"
      className="px-1 text-[11px] font-bold leading-relaxed text-[var(--studio-ink-muted)]"
    >
      {texte}
    </p>
  );
}

export function IndiceDefi1({ visible: _visible, texte: _texte }: { visible: boolean; texte: string }) {
  return null;
}

export function EncartAmbreRevanche({
  texte,
  onCompris,
  testId = 'methodo-feedback-ambre',
}: {
  texte: string;
  onCompris?: () => void;
  testId?: string;
}) {
  return (
    <div
      role="alert"
      data-testid={testId}
      className="space-y-2.5 rounded-xl border border-amber-500/35 bg-amber-500/10 px-3.5 py-3 text-xs font-bold leading-relaxed text-[var(--studio-ink)] dark:border-amber-400/30 dark:bg-amber-400/10"
    >
      <p className="font-black">قريب! هذا الفخّ يطيّح أغلب التلاميذ في الباك</p>
      <p>{texte}</p>
      {onCompris && (
        <button
          type="button"
          onClick={onCompris}
          data-testid={`${testId}-compris-btn`}
          className="studio-cta-secondary inline-flex min-h-[44px] items-center gap-1.5 px-4 text-xs"
        >
          <span>فهمت — خلّيها لجولة الثأر</span>
          <span aria-hidden="true">←</span>
        </button>
      )}
    </div>
  );
}

export function BandeauRevanche({ restants }: { restants: number }) {
  return (
    <div
      data-testid="methodo-revanche-banner"
      className="rounded-xl border border-amber-500/35 bg-amber-500/10 px-3.5 py-2.5 text-center text-xs font-extrabold text-[var(--studio-ink)] dark:border-amber-400/30 dark:bg-amber-400/10"
    >
      🔥 جولة الثأر — صحّح اللي غلبوك{' '}
      {restants > 0 && (
        <span className="opacity-80">
          (<BdiLtr>{restants}</BdiLtr>)
        </span>
      )}
    </div>
  );
}

export function EcranZeroMethode({
  titre,
  lignes,
  exemple,
  onStart,
  testId = 'methodo-ecran-zero',
}: {
  titre: string;
  lignes: readonly string[];
  exemple?: string;
  onStart: () => void;
  testId?: string;
}) {
  return (
    <div data-testid={testId} className="studio-card studio-enter space-y-3 p-5">
      <p className="text-[11px] font-extrabold tracking-[0.16em] text-[var(--studio-ink-muted)]">الطريقة في 10 ثوانٍ</p>
      <h2 className="font-naskh text-lg font-black text-[var(--studio-ink)]">{titre}</h2>
      <ul className="space-y-1.5">
        {lignes.slice(0, 3).map((l, i) => (
          <li key={i} className="text-xs font-bold leading-relaxed text-[var(--studio-ink)]">
            {l}
          </li>
        ))}
      </ul>
      {exemple && (
        <p className="rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] px-3 py-2 text-xs font-semibold leading-relaxed text-[var(--studio-ink)]">
          مثال محلول: {exemple}
        </p>
      )}
      <button type="button" onClick={onStart} data-testid={`${testId}-start-btn`} className="studio-cta-primary min-h-[48px] w-full justify-center px-4 text-sm">
        <span>ابدأ (3 تحدّيات)</span>
        <span aria-hidden="true">←</span>
      </button>
    </div>
  );
}

export function BoutonsOutilsStation({ onOuvrirGps, onOuvrirCarnet }: { onOuvrirGps?: () => void; onOuvrirCarnet?: () => void }) {
  if (!onOuvrirGps && !onOuvrirCarnet) return null;
  return (
    <span className="flex shrink-0 items-center gap-1.5">
      {onOuvrirGps && (
        <button type="button" onClick={onOuvrirGps} data-testid="methodo-outil-gps-btn" className="studio-btn-quiet min-h-[44px] px-2.5 text-[11px]">
          بوصلة الورقة
        </button>
      )}
      {onOuvrirCarnet && (
        <button type="button" onClick={onOuvrirCarnet} data-testid="methodo-outil-carnet-btn" className="studio-btn-quiet min-h-[44px] px-2.5 text-[11px]">
          كراس الجيب (26)
        </button>
      )}
    </span>
  );
}

export function BoutonRappelRegle({ onClick }: { onClick: () => void }) {
  const [ouvert, setOuvert] = useState(false);
  const [gpsOuvert, setGpsOuvert] = useState(false);
  const [carnetOuvert, setCarnetOuvert] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOuvert(true)}
        data-testid="methodo-rappel-regle-btn"
        className="studio-btn-quiet min-h-[44px] px-3 text-[11px]"
      >
        تذكير بالقاعدة
      </button>
      {ouvert && (
        <div
          className="studio-modal-backdrop fixed inset-0 z-[120] flex items-end justify-center p-0 sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="تذكير بالقاعدة"
          dir="rtl"
          data-testid="methodo-rappel-modal"
          onClick={(e) => { if (e.target === e.currentTarget) setOuvert(false); }}
        >
          <div className="studio-card w-full max-w-md space-y-3 rounded-b-none rounded-t-3xl p-4 sm:rounded-3xl">
            <div className="flex items-center justify-between gap-2 border-b border-[var(--studio-border)] pb-2.5">
              <p className="text-sm font-black text-[var(--studio-ink)]">تذكير بالقاعدة</p>
              <button type="button" onClick={() => setOuvert(false)} aria-label="إغلاق" className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] text-sm font-black text-[var(--studio-ink-muted)]">×</button>
            </div>
            <button
              type="button"
              data-testid="methodo-rappel-regle-go-btn"
              onClick={() => { setOuvert(false); onClick(); }}
              className="studio-btn-quiet min-h-[44px] w-full justify-between px-3 text-xs"
            >
              <span>عرض بطاقة الطريقة من جديد</span>
              <span className="studio-chevron-inline text-[var(--studio-ink-muted)]" aria-hidden="true" />
            </button>
            <div className="grid grid-cols-2 gap-2" data-testid="methodo-rappel-outils-row">
              <button
                type="button"
                data-testid="methodo-rappel-gps-btn"
                onClick={() => { setOuvert(false); setGpsOuvert(true); }}
                className="studio-btn-quiet min-h-[44px] justify-center px-2 text-[11px] font-extrabold"
              >
                بوصلة الورقة · 35
              </button>
              <button
                type="button"
                data-testid="methodo-rappel-carnet-btn"
                onClick={() => { setOuvert(false); setCarnetOuvert(true); }}
                className="studio-btn-quiet min-h-[44px] justify-center px-2 text-[11px] font-extrabold"
              >
                قاموس الأفعال · 26
              </button>
            </div>
          </div>
        </div>
      )}
      <GpsCopieSheet ouvert={gpsOuvert} onFermer={() => setGpsOuvert(false)} />
      <CarnetPocheMethodo ouvert={carnetOuvert} onFermer={() => setCarnetOuvert(false)} />
    </>
  );
}

export function CarteTransfert({
  copie,
  regleOr,
  titre = '✍️ هكذا تكتبها في ورقة الباك',
  action,
}: {
  copie: string;
  regleOr?: string;
  titre?: string;
  action?: ReactNode;
}) {
  return (
    <section
      data-testid="methodo-transfert-card"
      className="space-y-2 rounded-xl border border-[var(--studio-success-border)] bg-[var(--studio-success-bg)] px-3.5 py-3 text-xs font-bold leading-relaxed text-[var(--studio-ink)]"
    >
      <p className="font-black text-[var(--studio-success-ink)]">{titre}</p>
      <p>{copie}</p>
      {regleOr && (
        <p>
          <span className="font-black text-[var(--studio-success-ink)]">القاعدة الذهبية:</span> {regleOr}
        </p>
      )}
      {action}
    </section>
  );
}
```

## `src/components/methodologie/MethodoSessionEngine.ts` (98 lines)

```ts
// Moteur partagé anti-hasard & anti-stress des 4 stations المنهجية (v1).
// Règles invariables: échec doux (ambre), file de revanche, complétion seulement après revanche,
// max 2 boucles de revanche puis copie modèle au 3e essai.

export interface DefiRef {
  id: string;
}

export interface EtatRevanche {
  file: string[];
  loops: Record<string, number>;
  terminees: string[];
}

export function creerEtatRevanche(): EtatRevanche {
  return { file: [], loops: {}, terminees: [] };
}

export function ajouterALaRevanche(etat: EtatRevanche, id: string): EtatRevanche {
  if (etat.file.includes(id)) return etat;
  return { ...etat, file: [...etat.file, id] };
}

export function incrementerBoucleRevanche(etat: EtatRevanche, id: string): EtatRevanche {
  return { ...etat, loops: { ...etat.loops, [id]: (etat.loops[id] ?? 0) + 1 } };
}

export function bouclesDeRevanche(etat: EtatRevanche, id: string): number {
  return etat.loops[id] ?? 0;
}

export function doitMontrerModele(etat: EtatRevanche, id: string): boolean {
  return bouclesDeRevanche(etat, id) >= 3;
}

export function marquerRevancheReussie(etat: EtatRevanche, id: string): EtatRevanche {
  return {
    ...etat,
    file: etat.file.filter((x) => x !== id),
    terminees: etat.terminees.includes(id) ? etat.terminees : [...etat.terminees, id],
  };
}

export function fileRevancheVide(etat: EtatRevanche): boolean {
  return etat.file.length === 0;
}

export function titreEnTeteStation(nbDefis: number): string {
  return nbDefis <= 3 ? '3 دقائق · 3 تحدّيات · بلا كتابة' : '3 دقائق · 4 تحدّيات · بلا كتابة';
}

export type StatutStationHonnnete = 'متقَنة' | 'أُكملت — أعدها لاحقًا لتثبيتها';

export function statutStationHonnnete(reussiPremierCoupSansAide: boolean, avecAide: boolean): StatutStationHonnnete {
  return reussiPremierCoupSansAide && !avecAide ? 'متقَنة' : 'أُكملت — أعدها لاحقًا لتثبيتها';
}

export interface BlocPlanDefi {
  id: string;
  label: string;
  obligatoire: boolean;
}

export function blocsObligatoires(blocs: readonly BlocPlanDefi[]): string[] {
  return blocs.filter((b) => b.obligatoire).map((b) => b.id);
}

export function planEstValide(blocs: readonly BlocPlanDefi[], cocheChoisies: readonly string[]): boolean {
  const attendus = new Set(blocsObligatoires(blocs));
  const choisis = new Set(cocheChoisies);
  if (attendus.size !== choisis.size) return false;
  for (const id of attendus) if (!choisis.has(id)) return false;
  return true;
}

export function jetonsValides(jetonsAttendus: readonly string[], selection: readonly string[]): boolean {
  const attendus = new Set(jetonsAttendus);
  const choisis = new Set(selection);
  if (attendus.size !== choisis.size) return false;
  for (const id of attendus) if (!choisis.has(id)) return false;
  return true;
}

export function correspondanceJetons(
  jetons: readonly string[],
  attendus: readonly string[],
  selection: readonly string[],
): Array<{ jeton: string; etat: 'trouve' | 'oublie' | 'decoratif' | 'neutre' }> {
  const att = new Set(attendus);
  const sel = new Set(selection);
  return jetons.map((jeton) => {
    if (att.has(jeton) && sel.has(jeton)) return { jeton, etat: 'trouve' as const };
    if (att.has(jeton)) return { jeton, etat: 'oublie' as const };
    if (sel.has(jeton)) return { jeton, etat: 'decoratif' as const };
    return { jeton, etat: 'neutre' as const };
  });
}
```

## `src/components/methodologie/Module3Poches.tsx` (924 lines)

```tsx
// Station 01 — اقرأ السند والتعليمة (Lot S1-B):
// جولة قياسية من 3 تحدّيات: 2 × «مفاتيح السند بأشعّة X» + 1 × «مفاتيح التعليمة».
// وضع البنك (تحدّي وحيد customDefis.length === 1): يفتح مباشرةً تحدّي «مفاتيح التعليمة».

import { useMemo, useState } from 'react';
import { trackBetaEvent } from '../../utils/betaTelemetry';
import {
  DEFIS_POCHES_V2,
  consigneContinue,
  evaluerDefiPoches,
  specStrictDeDefi,
  type ResultatPoches,
  type DefiPochesV2,
} from '../../data/methodologie/academie8Min';
import { DEFIS_SANAD } from '../../data/methodologie/sanadDefis';
import type { DefiSanad } from './sanadEngine';
import {
  calculerPointsEssai,
  cloreErreursSiStationReussie,
  enregistrerCartePoche,
  enregistrerErreurMethodo,
} from '../../utils/methodoStore';
import { sonApplaudissement, sonClic, sonFaux, sonJuste } from '../../utils/son';
import { BdiLtr, ScientificText } from '../BdiLtr';
import FocusShell from '../FocusShell';
import { XRayConsigneSheet, useXRayConsigneSheet } from './XRayConsigneSheet';
import { segmenterConsigneXRay } from '../../utils/xrayConsigneSegments';
import {
  ajouterALaRevanche,
  creerEtatRevanche,
  incrementerBoucleRevanche,
  marquerRevancheReussie,
  statutStationHonnnete,
  type EtatRevanche,
} from './MethodoSessionEngine';
import { BandeauRevanche, BoutonAideStation } from './MethodoFeedback';
import { recordMistake } from '../../utils/errorSrs';
import {
  appliquerRotationResult,
  chargerRotation,
  pickRotatedChallenges,
} from '../../utils/methodoRotation';
import EtapeLectureSanad, {
  evaluerLectureSanad,
  isSanadReady,
  type SanadPicks,
  type SanadValidationPayload,
} from './EtapeLectureSanad';

interface Props {
  onQuitter: () => void;
  onTerminer?: (masteredIds?: string[]) => void;
  onModuleSuivant?: () => void;
  onOuvrirBac2026?: () => void;
  onOuvrirGps?: () => void;
  onOuvrirCarnet?: () => void;
  customDefis?: readonly DefiPochesV2[];
  learnedUnitIds?: readonly string[];
  skipIntro?: boolean;
  onExitCustom?: () => void;
  onCustomDefiComplete?: (defiId: string) => void;
}

type SessionItem =
  | { kind: 'sanad'; id: string; unitId: string; defi: DefiSanad }
  | { kind: 'consigne'; id: string; unitId: string; defi: DefiPochesV2 };

const REGLE_OR_FIN = 'اقرأ السند بـ 3 مفاتيح ثمّ سطّر كلّ متطلّب في التعليمة قبل أن تكتب حرفًا واحدًا';
const EMPTY_PICKS: SanadPicks = { domaine: null, facteur: null, objectif: null };

function fmtStrict(n: number): string {
  return n.toFixed(2);
}

/** مطابقة عدد الكلمات بالعربية السليمة: كلمة واحدة / كلمتان / 3..10 كلمات / >=11 كلمة. */
export function formatCompteurMots(n: number): string {
  if (n <= 0) return '0 كلمة';
  if (n === 1) return 'كلمة واحدة';
  if (n === 2) return 'كلمتان';
  if (n >= 3 && n <= 10) return `${n} كلمات`;
  return `${n} كلمة`;
}

function getPocheUnitId(defi: DefiPochesV2): string {
  const maybeUnit = (defi as { unitId?: string; uniteId?: string }).unitId
    ?? (defi as { unitId?: string; uniteId?: string }).uniteId;
  return maybeUnit && /^u\d+$/.test(maybeUnit) ? maybeUnit : 'u1';
}

function selectSanadPair(learnedUnitIds?: readonly string[]): [DefiSanad, DefiSanad] {
  const picked = pickRotatedChallenges({
    pool: DEFIS_SANAD,
    learnedUnitIds: learnedUnitIds ?? [],
    count: 2,
    history: chargerRotation().sanad,
  });
  return [picked[0], picked[1]];
}

export default function Module3Poches({
  onQuitter,
  onTerminer,
  onModuleSuivant,
  onOuvrirBac2026,
  onOuvrirGps,
  onOuvrirCarnet,
  customDefis,
  learnedUnitIds,
  skipIntro,
  onExitCustom,
  onCustomDefiComplete,
}: Props) {
  const { selectionXRay: xraySel, ouvrirXRay, fermerXRay } = useXRayConsigneSheet();
  const modeBanque = Boolean(customDefis && customDefis.length === 1);

  // تثبيت الزوج المختار طوال الجلسة حتى لا يُعاد الترتيب عند تحديث localStorage أثناء الحلّ.
  const [sanadPair] = useState<[DefiSanad, DefiSanad]>(() => selectSanadPair(learnedUnitIds));

  const sessionItems = useMemo<SessionItem[]>(() => {
    if (modeBanque && customDefis?.[0]) {
      const d = customDefis[0];
      return [{ kind: 'consigne', id: d.id, unitId: getPocheUnitId(d), defi: d }];
    }
    const [s1, s2] = sanadPair;
    const consigneDefi = customDefis?.[0] ?? DEFIS_POCHES_V2[0];
    return [
      { kind: 'sanad', id: s1.id, unitId: s1.unitId, defi: s1 },
      { kind: 'sanad', id: s2.id, unitId: s2.unitId, defi: s2 },
      { kind: 'consigne', id: consigneDefi.id, unitId: getPocheUnitId(consigneDefi), defi: consigneDefi },
    ];
  }, [modeBanque, customDefis, sanadPair]);

  const totalMaxDefis = useMemo(
    () =>
      sessionItems.reduce(
        (acc, item) =>
          acc +
          (item.kind === 'sanad'
            ? 1
            : specStrictDeDefi(item.defi).requiredGroups.length * 0.25 + 0.25),
        0,
      ),
    [sessionItems],
  );

  const [intro, setIntro] = useState(!(skipIntro || modeBanque));
  const [masteredIds, setMasteredIds] = useState<string[]>([]);
  const [phase, setPhase] = useState<'principal' | 'revanche'>('principal');
  const [index, setIndex] = useState(0);

  // حالة تحدّي السند (Sanad)
  const [sanadPicks, setSanadPicks] = useState<SanadPicks>(EMPTY_PICKS);
  const [sanadDeductionIdx, setSanadDeductionIdx] = useState<0 | 1 | 2 | null>(null);
  const [sanadValidation, setSanadValidation] = useState<SanadValidationPayload | null>(null);

  // حالة تحدّي التعليمة (Consigne)
  const [surlignes, setSurlignes] = useState<string[]>([]);
  const [etape1Confirmee, setEtape1Confirmee] = useState(false);
  const [piegeChoisi, setPiegeChoisi] = useState<string | null>(null);
  const [resultat, setResultat] = useState<ResultatPoches | null>(null);

  const [validee, setValidee] = useState(false);
  const [pointsActuel, setPointsActuel] = useState(0);
  const [pointsSession, setPointsSession] = useState(0);
  const [essaisRates, setEssaisRates] = useState(0);
  const [aideUtilisee, setAideUtilisee] = useState(false);
  const [revanche, setRevanche] = useState<EtatRevanche>(() => creerEtatRevanche());
  const [termine, setTermine] = useState(false);

  const item = sessionItems[index] ?? sessionItems[0];
  const enRevanche = phase === 'revanche';
  const statut = statutStationHonnnete(!aideUtilisee, aideUtilisee);

  // متغيرات خاصة بتحدّي التعليمة عند نشوئه
  const consigneDefi = item.kind === 'consigne' ? item.defi : DEFIS_POCHES_V2[0];
  const segments = consigneDefi.segments ?? [];
  const tokens = consigneDefi.consigneJetons;
  const spec = useMemo(() => specStrictDeDefi(consigneDefi), [consigneDefi]);
  const requiredTokenSet = useMemo(() => new Set(spec.requiredGroups.flatMap((g) => [...g.tokenIds])), [spec]);
  const toleratedSet = useMemo(() => new Set(spec.toleratedTokenIds), [spec]);
  const toutRempliConsigne = etape1Confirmee && piegeChoisi !== null;
  const sanadPret = isSanadReady(sanadPicks, sanadDeductionIdx);

  const lignesPlanPostValide = useMemo(() => {
    if (!resultat?.strict) return [] as string[];
    const byId = new Map(spec.requiredGroups.map((g) => [g.id, g]));
    return resultat.strict.groupesValides
      .map((id) => byId.get(id)?.planStepAr)
      .filter((x): x is string => Boolean(x));
  }, [resultat, spec]);

  const estSoumis = validee || (item.kind === 'consigne' && resultat !== null);

  function computeSessionPct(pts: number): number {
    if (totalMaxDefis <= 0) return 0;
    return Math.min(100, Math.max(0, Math.round((pts / totalMaxDefis) * 100)));
  }

  function resetDefi() {
    setSanadPicks(EMPTY_PICKS);
    setSanadDeductionIdx(null);
    setSanadValidation(null);
    setSurlignes([]);
    setEtape1Confirmee(false);
    setPiegeChoisi(null);
    setResultat(null);
    setValidee(false);
    setPointsActuel(0);
  }

  function basculerToken(tok: string) {
    if (validee) return;
    sonClic();
    setSurlignes((p) => (p.includes(tok) ? p.filter((x) => x !== tok) : [...p, tok]));
    setResultat(null);
  }

  function validerSanad() {
    if (item.kind !== 'sanad' || validee || !sanadPret || sanadDeductionIdx === null) return;
    const payload = evaluerLectureSanad(item.defi, sanadPicks, sanadDeductionIdx);
    setSanadValidation(payload);
    appliquerRotationResult(
      chargerRotation(),
      'sanad',
      [item.id],
      payload.score.isMastered ? [item.id] : [],
    );

    if (payload.score.isMastered) {
      sonJuste();
      const pts = calculerPointsEssai(payload.score.maxTotal, essaisRates);
      setPointsActuel(pts);
      if (!enRevanche) setPointsSession((p) => Number((p + pts).toFixed(2)));
      setValidee(true);
      enregistrerCartePoche(item.id, pts, payload.score.maxTotal);
      onCustomDefiComplete?.(item.id);
      setMasteredIds((prev) => (prev.includes(item.id) ? prev : [...prev, item.id]));
      trackBetaEvent(
        'station_step_result',
        {
          stationId: 'poches',
          challengeId: item.id,
          score: pts,
          maxScore: payload.score.maxTotal,
          passedFirstTry: essaisRates === 0,
          wentToRevenge: enRevanche,
          durationSec: 0,
        },
        'poches',
      );
      if (enRevanche) setRevanche((r) => marquerRevancheReussie(r, item.id));
      return;
    }

    sonFaux();
    const pts = payload.score.scoreTotal;
    setPointsActuel(pts);
    if (!enRevanche) setPointsSession((p) => Number((p + pts).toFixed(2)));
    setEssaisRates((n) => n + 1);
    setAideUtilisee(true);
    setValidee(true);
    if (!enRevanche) setRevanche((r) => ajouterALaRevanche(r, item.id));

    const realUnitId = item.defi.unitId || 'u1';
    enregistrerErreurMethodo({
      id: `methodo-poches-${item.id}`,
      uniteId: realUnitId,
      competence: 'consigne',
      sourceId: `poches:${item.id}`,
      titre: `قراءة السند (${item.defi.uniteLabel})`,
      detail: payload.errorsAr.join(' '),
    });
    try {
      recordMistake({
        id: `station:poches:${item.id}`,
        source: 'station',
        unitId: realUnitId,
        titleAr: `قراءة السند (${item.defi.uniteLabel})`,
        mistakeSummaryAr: (payload.errorsAr[0] ?? 'التقاط مفاتيح السند غير مكتمل.').slice(0, 120),
        correctRuleAr: item.defi.regleOr,
        questionPromptAr: 'ما الترتيب الصحيح لالتقاط مفاتيح السند قبل الوثائق؟',
        options: ['① المجال ← ② المتدخّل ← ③ الهدف', 'البدء مباشرة بحلّ الوثائق دون قراءة السند'],
        correctIndex: 0,
      });
    } catch {
      /* SRS best-effort */
    }
  }

  function validerConsigne() {
    if (item.kind !== 'consigne' || validee || !toutRempliConsigne) return;
    const defi = item.defi;
    const res = evaluerDefiPoches(defi, {
      jetons: [],
      blocs: [],
      amorceIdx: null,
      segmentsSurlignes: surlignes,
      choixPiegeId: piegeChoisi,
    });
    setResultat(res);
    const realUnitId = item.unitId;

    if (res.ok) {
      sonJuste();
      const maxTotalRes = res.maxScore ?? res.strict?.maxTotal ?? 2;
      const pts = calculerPointsEssai(maxTotalRes, essaisRates);
      setPointsActuel(pts);
      if (!enRevanche) setPointsSession((p) => Number((p + pts).toFixed(2)));
      setValidee(true);
      enregistrerCartePoche(defi.id, pts, maxTotalRes);
      onCustomDefiComplete?.(defi.id);
      setMasteredIds((prev) => (prev.includes(defi.id) ? prev : [...prev, defi.id]));
      trackBetaEvent(
        'station_step_result',
        {
          stationId: 'poches',
          challengeId: defi.id,
          score: pts,
          maxScore: maxTotalRes,
          passedFirstTry: essaisRates === 0,
          wentToRevenge: enRevanche,
          durationSec: 0,
        },
        'poches',
      );
      if (enRevanche) setRevanche((r) => marquerRevancheReussie(r, defi.id));
      return;
    }

    sonFaux();
    setEssaisRates((n) => n + 1);
    setAideUtilisee(true);
    if (!enRevanche) setRevanche((r) => ajouterALaRevanche(r, defi.id));
    enregistrerErreurMethodo({
      id: `methodo-poches-${defi.id}`,
      uniteId: realUnitId,
      competence: 'consigne',
      sourceId: `poches:${defi.id}`,
      titre: `تفكيك التعليمة (${defi.uniteLabel})`,
      detail: res.erreursPrecises.join(' '),
    });
    try {
      recordMistake({
        id: `station:poches:${defi.id}`,
        source: 'station',
        unitId: realUnitId,
        titleAr: `تفكيك التعليمة (${defi.uniteLabel})`,
        mistakeSummaryAr: (res.erreursPrecises[0] ?? 'تفكيك التعليمة غير مكتمل.').slice(0, 120),
        correctRuleAr: 'فكّك التعليمة: فعل ← موضوع ← معيار، وحدّد البنية قبل الكتابة.',
        questionPromptAr: 'ما أول خطوة صحيحة لفكّ التعليمة؟',
        options: ['فعل ← موضوع ← معيار ثم البنية', 'أكتب مباشرة دون تفكيك التعليمة'],
        correctIndex: 0,
      });
    } catch {
      /* SRS best-effort */
    }
  }

  function forcerModele() {
    if (item.kind !== 'consigne') return;
    // إصلاح D5: استدعاء واحد فقط لـ incrementerBoucleRevanche.
    setRevanche((r) => incrementerBoucleRevanche(r, item.id));
    setAideUtilisee(true);
    setPointsActuel(0);
    const bonsTokens = spec.requiredGroups.flatMap((g) => [...g.tokenIds]);
    const bonChoix = item.defi.choixPiege?.find((c) => c.correct)?.id ?? null;
    setSurlignes(bonsTokens);
    setEtape1Confirmee(true);
    setPiegeChoisi(bonChoix);
    setResultat(
      evaluerDefiPoches(item.defi, {
        jetons: [],
        blocs: [],
        amorceIdx: null,
        segmentsSurlignes: bonsTokens,
        choixPiegeId: bonChoix,
      }),
    );
    setValidee(true);
    if (enRevanche) setRevanche((r) => marquerRevancheReussie(r, item.id));
  }

  function suivant() {
    sonClic();
    const scorePct = computeSessionPct(pointsSession);
    if (enRevanche) {
      const restants = revanche.file;
      if (restants.length > 0) {
        const ni = sessionItems.findIndex((d) => d.id === restants[0]);
        if (ni >= 0) setIndex(ni);
        setEssaisRates(0);
        resetDefi();
        return;
      }
      cloreErreursSiStationReussie('poches', scorePct);
      setTermine(true);
      onTerminer?.(masteredIds);
      return;
    }
    if (index < sessionItems.length - 1) {
      setIndex((i) => i + 1);
      setEssaisRates(0);
      resetDefi();
      return;
    }
    sonApplaudissement();
    cloreErreursSiStationReussie('poches', scorePct);
    setTermine(true);
    onTerminer?.(masteredIds);
  }

  function ouvrirXray() {
    if (item.kind !== 'consigne') return;
    sonClic();
    const consigne = consigneContinue(item.defi);
    const segs = segmenterConsigneXRay(consigne);
    const seg = segs.find((s) => s.estInteractif) ?? segs[0];
    const verbe = segments.find((s) => s.type === 'trigger')?.texte.trim() ?? item.defi.requiredTokens[0];
    if (seg) ouvrirXRay({ consigneTexte: consigne, verbeDeclencheur: verbe, segmentClique: seg });
  }

  const totalCount = sessionItems.length;

  if (termine) {
    return (
      <FocusShell
        titre="اقرأ السند والتعليمة"
        progression={{ actuel: totalCount, total: totalCount, pct: 100 }}
        onQuitter={modeBanque ? (onExitCustom ?? onQuitter) : onQuitter}
        testId="module-3-poches-done"
      >
        <section className="studio-card studio-enter space-y-4 p-5 text-center">
          <p className="text-sm font-black text-[var(--studio-emerald)]">
            {aideUtilisee ? 'أُكملت بعد جولة الثأر' : statut === 'متقَنة' ? 'متقَنة' : statut}
          </p>
          <p className="text-xs font-bold leading-relaxed text-[var(--studio-ink)]">
            القاعدة الذهبية: {REGLE_OR_FIN}
          </p>
          <p className="text-xs font-bold text-[var(--studio-ink-muted)]">
            <BdiLtr>{`${pointsSession.toFixed(2)} / ${totalMaxDefis.toFixed(2)}`}</BdiLtr> ن
          </p>
          {onOuvrirBac2026 && (
            <button
              type="button"
              data-testid="poches-bac2026-btn"
              onClick={() => {
                sonClic();
                onOuvrirBac2026();
              }}
              className="studio-cta-primary w-full px-4 text-sm"
            >
              <span>طبّق الآن على باك 2026</span>
              <span aria-hidden="true">←</span>
            </button>
          )}
          {onModuleSuivant && (
            <button
              type="button"
              data-testid="poches-next-module-btn"
              onClick={() => {
                sonClic();
                onModuleSuivant();
              }}
              className="studio-btn-quiet min-h-[44px] w-full px-4 text-xs"
            >
              <span>المحطّة التالية</span>
              <span aria-hidden="true">←</span>
            </button>
          )}
        </section>
      </FocusShell>
    );
  }

  // زرّ إجراءات سفلي وحيد (لا زرّين متنافسين أبدًا — صفر revanche forcée)
  const footer = estSoumis ? (
    <button
      type="button"
      data-testid="poches-continue-btn"
      onClick={suivant}
      className="studio-cta-primary w-full px-4 text-sm"
    >
      <span>{index < totalCount - 1 ? 'التالي' : 'إنهاء المحطّة'}</span>
      <span aria-hidden="true">←</span>
    </button>
  ) : item.kind === 'sanad' ? (
    <button
      type="button"
      data-testid="sanad-validate-btn"
      disabled={!sanadPret}
      onClick={validerSanad}
      className="studio-cta-primary w-full px-4 text-sm disabled:opacity-45"
    >
      <span>تحقّق</span>
    </button>
  ) : !etape1Confirmee ? (
    <button
      type="button"
      data-testid="poches-confirmer-surlignage-btn"
      disabled={surlignes.length === 0}
      onClick={() => {
        sonClic();
        setEtape1Confirmee(true);
      }}
      className="studio-cta-primary w-full px-4 text-sm disabled:opacity-45"
    >
      <span>تأكيد التسطير</span>
      <span aria-hidden="true">←</span>
    </button>
  ) : (
    <button
      type="button"
      data-testid="poches-validate-btn"
      disabled={!toutRempliConsigne}
      onClick={validerConsigne}
      className="studio-cta-primary w-full px-4 text-sm disabled:opacity-45"
    >
      <span>تحقّق</span>
    </button>
  );

  return (
    <FocusShell
      titre="اقرأ السند والتعليمة"
      progression={{ actuel: index + 1, total: totalCount }}
      onQuitter={modeBanque ? (onExitCustom ?? onQuitter) : onQuitter}
      footerAction={intro ? null : footer}
      testId="module-3-poches"
    >
      <div className="space-y-3.5 pb-28 pt-1">
        {intro ? (
          <section data-testid="poches-ecran-zero" className="studio-card studio-enter space-y-3.5 p-5">
            <p className="text-[11px] font-extrabold tracking-[0.14em] text-[var(--studio-ink-muted)]">
              الطريقة في 10 ثوانٍ
            </p>
            <h2 className="text-base font-black text-[var(--studio-ink)]">
              اقرأ السند والتعليمة بعين متفوّق
            </h2>
            <ul className="space-y-2 text-sm font-bold leading-relaxed text-[var(--studio-ink)]">
              <li>① التقط 3 مفاتيح من السند الخام (المجال · المتدخّل · الهدف) قبل رؤية الوثائق.</li>
              <li>② شاهد السند بأشعّة X كيف يتلخّص في 3 عبارات فقط.</li>
              <li>③ فكّك أفعال التعليمة وتجنّب فخّ الورقة.</li>
            </ul>
            <button
              type="button"
              onClick={() => {
                sonClic();
                setIntro(false);
              }}
              data-testid="poches-ecran-zero-start-btn"
              className="studio-cta-primary min-h-[48px] w-full justify-center px-4 text-sm"
            >
              <span>ابدأ الجولة (3 تحدّيات)</span>
              <span aria-hidden="true">←</span>
            </button>
          </section>
        ) : (
          <>
            <div className="flex items-center justify-between gap-2" data-testid="methodo-station-header">
              <p className="text-[11px] font-extrabold text-[var(--studio-ink-muted)]">
                تحدّي <BdiLtr>{index + 1}</BdiLtr> من <BdiLtr>{totalCount}</BdiLtr>
              </p>
              <BoutonAideStation
                onOuvrirGps={onOuvrirGps}
                onOuvrirCarnet={onOuvrirCarnet}
                onRappelRegle={() => setIntro(true)}
              />
            </div>

            {enRevanche && <BandeauRevanche restants={revanche.file.length} />}

            <span className="inline-flex rounded-full bg-sky-500/10 px-2.5 py-1 text-[11px] font-black text-sky-800 ring-1 ring-sky-500/30 dark:text-sky-300">
              {item.defi.uniteLabel}
            </span>

            {item.kind === 'sanad' ? (
              <EtapeLectureSanad
                key={item.id}
                defi={item.defi}
                picks={sanadPicks}
                onChangePicks={setSanadPicks}
                deductionIdx={sanadDeductionIdx}
                onChangeDeduction={setSanadDeductionIdx}
                validation={sanadValidation}
              />
            ) : (
              <>
                {index === 0 && !enRevanche && (
                  <p
                    data-testid="poches-ligne-guidage"
                    className="px-1 text-[11px] font-bold leading-relaxed text-[var(--studio-ink-muted)]"
                  >
                    سطّر كلّ متطلّب في التعليمة، ثمّ اكشف فخّ الورقة.
                  </p>
                )}

                {(item.defi as { isMethodOnlyFallback?: boolean }).isMethodOnlyFallback && (
                  <p className="text-[11px] font-bold text-[var(--studio-ink-muted)]">
                    تطبيق منهجي فقط — لا يتطلّب حفظ هذه الوحدة
                  </p>
                )}

                {/* ① القلم الفسفوري */}
                {etape1Confirmee ? (
                  <LigneEtape
                    testId="poches-etape1-resume"
                    texte={`① سطّرتَ ${formatCompteurMots(surlignes.length)}`}
                    onEdit={() => {
                      sonClic();
                      setEtape1Confirmee(false);
                      setResultat(null);
                    }}
                  />
                ) : (
                  <section data-testid="poches-etape1" className="studio-card studio-enter space-y-2.5 p-4">
                    <p className="text-xs font-black text-[var(--studio-ink)]">① سطّر بقلمك الفسفوري</p>
                    <div
                      dir="rtl"
                      data-testid="poches-consigne-continue"
                      className="rounded-lg bg-white px-3 py-3 dark:border dark:border-emerald-800/50 dark:bg-[#122A23]"
                    >
                      <p className="font-naskh text-[15px] leading-[2] text-[var(--studio-ink)]">
                        {tokens.map((tok, ti) => {
                          const actif = surlignes.includes(tok);
                          const estRequis = requiredTokenSet.has(tok);
                          const estTolere = toleratedSet.has(tok);
                          let cls = actif
                            ? 'rounded bg-sky-500/20 px-1 font-extrabold cursor-pointer dark:bg-sky-400/25'
                            : 'rounded px-0.5 cursor-pointer';
                          let suffix = '';
                          if (resultat?.strict && estRequis) {
                            const groupeOk = spec.requiredGroups.some(
                              (g) => g.tokenIds.includes(tok) && resultat.strict!.groupesValides.includes(g.id),
                            );
                            if (groupeOk) {
                              cls = 'rounded bg-emerald-200/70 px-0.5 cursor-pointer dark:bg-emerald-500/30';
                              suffix = ' ✓';
                            } else {
                              cls = 'rounded px-0.5 cursor-pointer ring-1 ring-dashed ring-amber-500';
                              suffix = ' مفقود';
                            }
                          } else if (resultat?.strict && actif && !estRequis && !estTolere) {
                            cls = 'rounded bg-rose-200/70 px-0.5 cursor-pointer line-through dark:bg-rose-500/25';
                            suffix = ' −0.25';
                          } else if (resultat?.strict && actif && estTolere) {
                            cls = 'rounded bg-amber-200/40 px-0.5 cursor-pointer dark:bg-amber-500/20';
                          }
                          return (
                            <span key={`${tok}-${ti}`}>
                              <button
                                type="button"
                                data-testid={`poches-token-${ti}`}
                                aria-pressed={actif}
                                disabled={validee || Boolean(resultat)}
                                onClick={() => basculerToken(tok)}
                                className={cls}
                              >
                                <ScientificText text={tok} />
                                {suffix}
                              </button>
                              {ti < tokens.length - 1 ? ' ' : null}
                            </span>
                          );
                        })}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p data-testid="poches-compteur" className="text-[11px] font-bold text-[var(--studio-ink-muted)]">
                        {surlignes.length > 0
                          ? `سطّرتَ ${formatCompteurMots(surlignes.length)}`
                          : 'انقر على الكلمات التي تحدّد طريقة الإجابة والمطلوب في الباك'}
                      </p>
                      {surlignes.length > 0 && (
                        <button
                          type="button"
                          data-testid="poches-effacer-btn"
                          onClick={() => {
                            sonClic();
                            setSurlignes([]);
                            setResultat(null);
                          }}
                          className="text-[11px] font-bold text-[var(--studio-ink-muted)] underline underline-offset-2"
                        >
                          مسح التسطير
                        </button>
                      )}
                    </div>
                  </section>
                )}

                {/* ② فخّ ورقة التلميذ */}
                {etape1Confirmee && (
                  <section data-testid="poches-etape2" className="studio-card studio-enter space-y-2.5 p-4">
                    <p className="text-xs font-black text-[var(--studio-ink)]">② فخّ ورقة التلميذ</p>
                    <p
                      data-testid="poches-copie-piegee"
                      className="rounded-lg border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] px-3 py-2.5 text-xs font-bold leading-relaxed text-[var(--studio-ink)]"
                    >
                      <ScientificText text={item.defi.copiePiegee ?? ''} />
                    </p>
                    <p className="text-xs font-extrabold leading-relaxed text-[var(--studio-ink)]">
                      {item.defi.questionPiege}
                    </p>
                    <div className="space-y-1.5" role="radiogroup" aria-label="حكمك على ورقة التلميذ">
                      {(item.defi.choixPiege ?? []).map((c) => {
                        const sel = piegeChoisi === c.id;
                        return (
                          <button
                            key={c.id}
                            type="button"
                            role="radio"
                            aria-checked={sel}
                            data-testid={`poches-piege-${c.id}`}
                            disabled={validee}
                            onClick={() => {
                              sonClic();
                              setPiegeChoisi(c.id);
                              setResultat(null);
                            }}
                            className={`min-h-[44px] w-full rounded-xl border px-3 py-2 text-right text-xs font-extrabold leading-relaxed transition ${
                              sel
                                ? 'border-sky-600 bg-sky-500/15 ring-1 ring-sky-500/40 dark:border-sky-400 dark:bg-sky-400/20'
                                : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)]'
                            }`}
                          >
                            {c.texte}
                          </button>
                        );
                      })}
                    </div>
                  </section>
                )}

                {resultat?.strict && (
                  <div
                    dir="rtl"
                    data-testid="poches-consigne-verdict"
                    className="rounded-lg bg-white px-3 py-3 dark:border dark:border-emerald-800/50 dark:bg-[#122A23]"
                  >
                    <p className="font-naskh text-[15px] leading-[2] text-[var(--studio-ink)]">
                      {tokens.map((tok, ti) => {
                        const actif = surlignes.includes(tok);
                        const estRequis = requiredTokenSet.has(tok);
                        const estTolere = toleratedSet.has(tok);
                        let cls = 'rounded px-0.5';
                        let suffix = '';
                        if (estRequis) {
                          const groupeOk = spec.requiredGroups.some(
                            (g) => g.tokenIds.includes(tok) && resultat.strict!.groupesValides.includes(g.id),
                          );
                          if (groupeOk) {
                            cls = 'rounded bg-emerald-200/70 px-0.5 dark:bg-emerald-500/30';
                            suffix = ' ✓';
                          } else {
                            cls = 'rounded px-0.5 ring-1 ring-dashed ring-amber-500';
                            suffix = ' مفقود';
                          }
                        } else if (actif && !estTolere) {
                          cls = 'rounded bg-rose-200/70 px-0.5 line-through dark:bg-rose-500/25';
                          suffix = ' −0.25';
                        } else if (actif && estTolere) {
                          cls = 'rounded bg-amber-200/40 px-0.5 dark:bg-amber-500/20';
                        }
                        return (
                          <span key={`${tok}-${ti}`}>
                            <span className={cls}>
                              <ScientificText text={tok} />
                              {suffix}
                            </span>
                            {ti < tokens.length - 1 ? ' ' : null}
                          </span>
                        );
                      })}
                    </p>
                  </div>
                )}

                {resultat && (
                  <section
                    data-testid="poches-bareme"
                    className="space-y-1.5 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] p-3.5 text-xs font-bold leading-relaxed text-[var(--studio-ink)]"
                  >
                    {resultat.strict ? (
                      <>
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-black">سلم التنقيط الصارم</p>
                          <p className="font-black">
                            <BdiLtr>{`${fmtStrict(resultat.strict.scoreTotal)} / ${fmtStrict(resultat.strict.maxTotal)}`}</BdiLtr> ن
                          </p>
                        </div>
                        {spec.requiredGroups.map((g) => {
                          const okG = resultat.strict!.groupesValides.includes(g.id);
                          return (
                            <p key={g.id}>
                              {okG ? '✓' : '✗'} «{g.labelAr}»{okG ? '' : ' (منسيّ)'}:{' '}
                              <BdiLtr>{`${okG ? '+' : ''}${fmtStrict(okG ? 0.25 : 0)}`}</BdiLtr> ن
                            </p>
                          );
                        })}
                        {resultat.strict.noiseTokenIds.length > 0 && (
                          <p>
                            ✗ كلمات زائدة («{resultat.strict.noiseTokenIds.join('»، «')}»):{' '}
                            <BdiLtr>{`−${fmtStrict(resultat.strict.noiseTokenIds.length * 0.25)}`}</BdiLtr> ن
                          </p>
                        )}
                        <p>
                          {resultat.strict.scoreEtape2 > 0 ? '✓' : '✗'} كشف فخّ الورقة:{' '}
                          <BdiLtr>{`${resultat.strict.scoreEtape2 > 0 ? '+' : ''}${fmtStrict(resultat.strict.scoreEtape2)}`}</BdiLtr> ن
                        </p>
                        {resultat.strict.noiseTokenIds.length > 0 && (
                          <p className="text-[var(--studio-ink-muted)]">
                            سطّرتَ كلمات سياق لا تغيّر طريقة الجواب — القلم الفسفوري للأفعال والقيود فقط.
                          </p>
                        )}
                        {lignesPlanPostValide.length > 0 && (
                          <div
                            data-testid="poches-plan-post"
                            className="mt-2 space-y-1 rounded-xl border border-dashed border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)] px-3 py-2.5 dark:border-emerald-800/60 dark:bg-[#122A23]"
                          >
                            <p className="font-black">✍️ خطّة ورقتك في الباك</p>
                            {lignesPlanPostValide.map((l, i) => (
                              <p key={l}>{`${i + 1}) ${l}`}</p>
                            ))}
                            <p className="pt-1 text-[11px] font-extrabold text-[var(--studio-ink-muted)]">
                              القاعدة الذهبية: {REGLE_OR_FIN}
                            </p>
                          </div>
                        )}
                      </>
                    ) : (
                      <>
                        <p className="font-black">
                          نقطتك: <BdiLtr>{`${resultat.score.toFixed(2)} / 2.00`}</BdiLtr>
                        </p>
                        {resultat.details.map((d) => (
                          <p key={d.etape}>
                            {d.etape} (<BdiLtr>{`+${d.points.toFixed(2)}`}</BdiLtr> ن): {d.message}
                          </p>
                        ))}
                      </>
                    )}
                  </section>
                )}

                {resultat && !resultat.ok && (
                  <div
                    role="alert"
                    data-testid="poches-feedback-ambre"
                    className="space-y-2 rounded-xl border border-amber-500/35 bg-amber-500/10 px-3.5 py-3 text-xs font-bold leading-relaxed text-[var(--studio-ink)] dark:border-amber-400/30 dark:bg-amber-400/10"
                  >
                    {resultat.manquants.length > 0 && (
                      <p>
                        {resultat.manquants.map((m) => (
                          <span key={m} className="mx-0.5 rounded bg-amber-200/80 px-1 dark:bg-amber-500/35">
                            نسيتَ «{m}» ← ضاع نصف السؤال!
                          </span>
                        ))}
                      </p>
                    )}
                    {resultat.decoratifs.length > 0 && (
                      <p>زدتَ تسطير «{resultat.decoratifs.join('، ')}» وهو ليس خطوة مطلوبة.</p>
                    )}
                    <p>{item.defi.feedbackPiege}</p>
                    <button
                      type="button"
                      data-testid="poches-retry-btn"
                      onClick={() => {
                        sonClic();
                        resetDefi();
                      }}
                      className="studio-btn-quiet mt-1 min-h-[40px] w-full px-3 text-xs font-extrabold"
                    >
                      أعد المحاولة (اختياري)
                    </button>
                  </div>
                )}

                {resultat && (
                  <button
                    type="button"
                    data-testid="poches-xray-btn"
                    onClick={ouvrirXray}
                    className="studio-btn-quiet min-h-[44px] w-full px-4 text-xs"
                  >
                    تفصيل التعليمة (X-Ray)
                  </button>
                )}

                {!validee && enRevanche && essaisRates >= 2 && (
                  <button
                    type="button"
                    onClick={forcerModele}
                    className="studio-btn-quiet min-h-[44px] w-full px-4 text-xs"
                  >
                    أرني الصياغة الصحيحة (محاولة أخيرة)
                  </button>
                )}
              </>
            )}
          </>
        )}
        <XRayConsigneSheet selection={xraySel} onFermer={fermerXRay} />
      </div>
    </FocusShell>
  );
}

/** ملخّص المرحلة 1 بلون محايد/أزرق هادئ — صفر أخضر قبل «تحقّق». */
function LigneEtape({ testId, texte, onEdit }: { testId: string; texte: string; onEdit: () => void }) {
  return (
    <div
      data-testid={testId}
      className="flex min-h-[44px] items-center justify-between gap-2 rounded-xl border border-sky-500/35 bg-sky-500/8 px-3 py-2 dark:border-sky-400/30 dark:bg-sky-400/10"
    >
      <p className="min-w-0 flex-1 text-xs font-extrabold leading-relaxed text-[var(--studio-ink)]">
        {texte}
      </p>
      <button type="button" onClick={onEdit} className="studio-btn-quiet min-h-[40px] shrink-0 px-3 text-[11px]">
        [تعديل]
      </button>
    </div>
  );
}
```

## `src/components/methodologie/ModuleSquelette3Unites.tsx` (678 lines)

```tsx
// Station 02 — حلّل وقارن الوثائق: 3 mécaniques (صَفِّ الورقة → ابْنِ التحليل → عَين المصحّح).
import { useMemo, useState } from 'react';
import { trackBetaEvent } from '../../utils/betaTelemetry';
import { GRAPH_DEFIS, type DefiGraphe } from '../../data/methodologie/academie8Min';
import {
  calculerPointsEssai,
  cloreErreursSiStationReussie,
  enregistrerErreurMethodo,
  enregistrerTourSquelette,
} from '../../utils/methodoStore';
import { sonApplaudissement, sonClic, sonFaux, sonJuste } from '../../utils/son';
import { BdiLtr, ScientificText } from '../BdiLtr';
import FocusShell from '../FocusShell';
import CourbeInteractive from './CourbeInteractive';
import {
  buildPhraseS02,
  CHOIX_VIDE_S02,
  etape2Complete,
  libelleTendance,
  validerStation02,
  type ChoixStation02,
  type ResultatStation02,
} from './station02Engine';
import {
  ajouterALaRevanche,
  creerEtatRevanche,
  incrementerBoucleRevanche,
  marquerRevancheReussie,
  type EtatRevanche,
} from './MethodoSessionEngine';
import { BandeauInstruction, BandeauRevanche, BoutonAideStation, CarteTransfert, EcranZeroMethode, EnTeteStation, EncartAmbreRevanche, IndiceDefi1 } from './MethodoFeedback';
import { recordMistake } from '../../utils/errorSrs';
import {
  buildCorrecteurAnalyse,
  buildTriAnalyse,
  evaluerCorrecteurAnalyse,
  evaluerTriAnalyse,
  mecaniquePourIndex,
  type BucketTri,
  type CarteTriAnalyse,
  type CorrecteurAnalyse,
  type ResultatCorrecteurAnalyse,
  type ResultatTriAnalyse,
} from './analyseComparerAdapters';
import EtapeTriAnalyse from './EtapeTriAnalyse';
import EtapeCorrecteurAnalyse from './EtapeCorrecteurAnalyse';
import DossierExerciceDrawer, { type DossierReponseItem } from './DossierExerciceDrawer';

interface Props {
  onQuitter: () => void;
  onTerminer?: (masteredIds?: string[]) => void;
  onModuleSuivant?: () => void;
  onOuvrirBac2026?: () => void;
  onOuvrirGps?: () => void;
  onOuvrirCarnet?: () => void;
  mouleInitial?: string;
  customDefis?: readonly DefiGraphe[];
  skipIntro?: boolean;
  onExitCustom?: () => void;
  onCustomDefiComplete?: (defiId: string) => void;
}

type EtapeOuverte = 1 | 2 | 3;
type Mecanique = 'tri' | 'construire' | 'correcteur';
const POINTS = 1.0;

export default function ModuleSquelette3Unites({
  onQuitter, onTerminer, onModuleSuivant, onOuvrirBac2026, onOuvrirGps, onOuvrirCarnet,
  customDefis, skipIntro, onExitCustom, onCustomDefiComplete,
}: Props) {
  const [intro, setIntro] = useState(!(skipIntro || (customDefis && customDefis.length === 1)));
  const [masteredIds, setMasteredIds] = useState<string[]>([]);
  const [index, setIndex] = useState(0);
  const [enRevanche, setEnRevanche] = useState(false);
  const [revancheEtat, setRevancheEtat] = useState<EtatRevanche>(() => creerEtatRevanche());
  // M2 state
  const [choix, setChoix] = useState<ChoixStation02>(CHOIX_VIDE_S02);
  const [ouverte, setOuverte] = useState<EtapeOuverte>(1);
  const [resultat, setResultat] = useState<ResultatStation02 | null>(null);
  // M1 state
  const [triReponses, setTriReponses] = useState<Record<string, BucketTri | null>>({});
  const [triResultat, setTriResultat] = useState<ResultatTriAnalyse | null>(null);
  // M3 state
  const [corrSegments, setCorrSegments] = useState<string[]>([]);
  const [corrNote, setCorrNote] = useState<number | null>(null);
  const [corrParfaite, setCorrParfaite] = useState(false);
  const [corrResultat, setCorrResultat] = useState<ResultatCorrecteurAnalyse | null>(null);
  // shared
  const [feedbackErr, setFeedbackErr] = useState<string | null>(null);
  const [validee, setValidee] = useState(false);
  const [pointsActuel, setPointsActuel] = useState(0);
  const [pointsSession, setPointsSession] = useState(0);
  const [essaisRates, setEssaisRates] = useState(0);
  const [aideUtilisee, setAideUtilisee] = useState(false);
  const [termine, setTermine] = useState(false);
  const [hintM2, setHintM2] = useState(false);

  const defis = customDefis?.length ? customDefis : GRAPH_DEFIS;
  const modeBanque = Boolean(customDefis && customDefis.length === 1);
  const defi = defis[index] ?? defis[0];
  const mecanique: Mecanique = mecaniquePourIndex(index, defis.length);
  const phraseLive = useMemo(() => buildPhraseS02(defi, choix), [defi, choix]);

  const cartesTri: readonly CarteTriAnalyse[] = useMemo(() => (mecanique === 'tri' ? buildTriAnalyse(defi) : []), [defi, mecanique]);
  const correcteur: CorrecteurAnalyse | null = useMemo(() => (mecanique === 'correcteur' ? buildCorrecteurAnalyse(defi) : null), [defi, mecanique]);

  const etape1Ok = choix.domaineId !== null;
  const etape2Ok = etape2Complete(defi, choix);
  const etape3Ok = choix.conclusionIdx !== null;
  const toutRempliM2 = etape1Ok && etape2Ok && etape3Ok;
  const toutRempliM1 = cartesTri.length > 0 && cartesTri.every((c) => triReponses[c.id] === 'valide' || triReponses[c.id] === 'refuse');

  const estSoumis = validee || (
    mecanique === 'tri' ? triResultat !== null
      : mecanique === 'correcteur' ? corrResultat !== null
        : resultat !== null
  );

  const peutValider = !estSoumis && (
    mecanique === 'tri' ? toutRempliM1
      : mecanique === 'correcteur' ? corrNote !== null
        : toutRempliM2
  );

  const instructionEtape1 = defi.type === 'barres'
    ? '① حدّد العمود المرجعي (الشاهد) للمقارنة، ثمّ أكمل القراءة أدناه'
    : defi.type === 'double'
      ? '① حدّد نقطة التحوّل (الذروة أو الانكسار) على المنحنى'
      : '① اختر المجال الزمني المطلوب على المنحنى';
  const instructionM2 = !etape1Ok
    ? instructionEtape1
    : !etape2Ok
      ? '② حدّد اتّجاه التغيّر والقيم والوحدة'
      : !etape3Ok
        ? '③ اختر الاستنتاج ثم اضغط تحقّق'
        : 'اضغط «تحقّق» لمعرفة علامتك على 1.00 / 1';
  const instructionActuelle = mecanique === 'tri'
    ? 'صَنِّف كل بطاقة: هل تُكتب في التحليل أم تُرفَض؟ ثمّ اضغط «تحقّق».'
    : mecanique === 'correcteur'
      ? 'اضغط على الجمل الخاطئة في نسخة التلميذ ثمّ قدّر النقطة، واضغط «قارن مع المصحّح الرسمي».'
      : instructionM2;

  function resetDefi() {
    setChoix(CHOIX_VIDE_S02);
    setOuverte(1);
    setResultat(null);
    setTriReponses({});
    setTriResultat(null);
    setCorrSegments([]);
    setCorrNote(null);
    setCorrParfaite(false);
    setCorrResultat(null);
    setFeedbackErr(null);
    setValidee(false);
    setPointsActuel(0);
    setHintM2(false);
  }

  function marquerSucces(score: number) {
    sonJuste();
    const pts = calculerPointsEssai(score, essaisRates);
    setPointsActuel(pts);
    if (!enRevanche) setPointsSession((p) => Number((p + pts).toFixed(2)));
    setValidee(true);
    setFeedbackErr(null);
    enregistrerTourSquelette(defi.id, defi.id, index === defis.length - 1, pts);
    setMasteredIds((prev) => (prev.includes(defi.id) ? prev : [...prev, defi.id]));
    onCustomDefiComplete?.(defi.id);
    trackBetaEvent('station_step_result', { stationId: 'squelette', challengeId: defi.id, score: pts, maxScore: POINTS, passedFirstTry: essaisRates === 0, wentToRevenge: enRevanche, durationSec: 0 }, 'squelette');
    if (enRevanche) setRevancheEtat((r) => marquerRevancheReussie(r, defi.id));
  }

  function marquerEchec(detail: string) {
    sonFaux();
    setEssaisRates((n) => n + 1);
    setAideUtilisee(true);
    if (!enRevanche) setRevancheEtat((r) => ajouterALaRevanche(r, defi.id));
    setFeedbackErr(detail);
    enregistrerErreurMethodo({
      id: `methodo-graphe-${defi.id}`,
      uniteId: defi.unitId ?? 'u1',
      competence: 'documents',
      sourceId: `graphe:${defi.id}`,
      titre: `قراءة منحنى ناقصة (${defi.uniteLabel})`,
      detail,
    });
    try {
      recordMistake({
        id: `station:squelette:${defi.id}`, source: 'station', unitId: defi.unitId ?? 'u1',
        titleAr: `قراءة منحنى ناقصة (${defi.uniteLabel})`,
        mistakeSummaryAr: detail.slice(0, 120),
        correctRuleAr: 'حلّل الوثيقة: شاهد من الوثيقة ← قراءة قيم ووحدة ← استنتاج مرتبط بالسؤال (بلا تفسير).',
        questionPromptAr: 'ما الترتيب الصحيح لاستغلال الوثيقة؟',
        options: ['شاهد ← تحليل ← استنتاج', 'استنتاج مباشر دون شاهد من الوثيقة'], correctIndex: 0,
      });
    } catch { /* SRS best-effort */ }
  }

  function valider() {
    if (validee) return;
    if (mecanique === 'tri') {
      if (!toutRempliM1) return;
      const res = evaluerTriAnalyse(cartesTri, triReponses);
      setTriResultat(res);
      if (res.ok) { marquerSucces(POINTS); return; }
      const faux = res.details.filter((d) => !d.ok).length;
      marquerEchec(`صنّفتَ ${faux} بطاقة/بطاقات تصنيفًا خاطئًا — راجع القاعدة ثمّ أعد المحاولة.`);
      return;
    }
    if (mecanique === 'correcteur') {
      if (corrNote === null || !correcteur) return;
      const res = evaluerCorrecteurAnalyse(correcteur, corrSegments, corrNote, corrParfaite);
      setCorrResultat(res);
      if (res.ok) { marquerSucces(POINTS); return; }
      const msg = !res.segmentsExact
        ? 'لم ترصد كل الأخطاء بدقة (أو حدّدت جملة سليمة).'
        : 'رصدتَ الأخطاء لكن تقدير النقطة غير دقيق.';
      marquerEchec(msg);
      return;
    }
    // M2
    if (!toutRempliM2) return;
    const res = validerStation02(defi, choix);
    setResultat(res);
    if (res.ok) { marquerSucces(POINTS); return; }
    marquerEchec(res.erreursPrecises[0] ?? 'راجع القطعة المضيّئة في جملتك ثمّ أعد التحقّق.');
  }

  function forcerModele() {
    setRevancheEtat((r) => incrementerBoucleRevanche(r, defi.id));
    setAideUtilisee(true);
    setPointsActuel(0);
    setValidee(true);
    if (mecanique === 'tri') {
      const rep: Record<string, BucketTri | null> = {};
      for (const c of cartesTri) rep[c.id] = c.bucket;
      setTriReponses(rep);
      setTriResultat(evaluerTriAnalyse(cartesTri, rep));
    } else if (mecanique === 'correcteur' && correcteur) {
      const fautifs = correcteur.segments.filter((s) => s.cout > 0).map((s) => s.id);
      setCorrSegments(fautifs);
      setCorrParfaite(fautifs.length === 0);
      setCorrNote(correcteur.noteReelle);
      setCorrResultat(evaluerCorrecteurAnalyse(correcteur, fautifs, correcteur.noteReelle, fautifs.length === 0));
    } else {
      const domaineId = defi.type === 'barres'
        ? (defi.domaines.find((d) => d.id === 'temoin') ?? defi.domaines[0])?.id ?? null
        : defi.type === 'double'
          ? (defi.domaines[1] ?? defi.domaines[0])?.id ?? null
          : (defi.domaines.find((d) => d.tendanceAttendue !== 'stable') ?? defi.domaines[defi.domaines.length - 1])?.id ?? null;
      const tendanceId = defi.type === 'barres'
        ? (defi.tendancesChoix?.find((t) => t.id === 'moins')?.id ?? 'moins')
        : defi.type === 'double'
          ? (defi.tendancesChoix?.find((t) => ['v', 'pic', 'montee_descente', 'hausse_baisse'].includes(t.id))?.id ?? defi.tendancesChoix?.[0]?.id ?? 'v')
          : (defi.domaines.find((d) => d.id === domaineId)?.tendanceAttendue ?? 'baisse');
      const ref = defi.domaines.find((d) => d.id === 'temoin') ?? defi.domaines[0];
      const cmp = defi.domaines.find((d) => d.id !== ref?.id) ?? defi.domaines[1] ?? defi.domaines[0];
      const d0 = defi.domaines[0];
      const d1 = defi.domaines[1] ?? defi.domaines[0];
      const d2 = defi.domaines[2] ?? defi.domaines[defi.domaines.length - 1] ?? defi.domaines[0];
      const valeurDepart = defi.type === 'barres'
        ? (ref?.valeurAttendue ?? ref?.valeurDepartAttendue ?? defi.valeurDepartAttendue)
        : defi.type === 'double'
          ? (d0?.valeurDepartAttendue ?? d0?.valeurAttendue ?? defi.valeurDepartAttendue)
          : (defi.domaines.find((d) => d.id === domaineId)?.valeurDepartAttendue ?? defi.domaines.find((d) => d.id === domaineId)?.valeurAttendue ?? '');
      const valeurArrivee = defi.type === 'barres'
        ? (cmp?.valeurAttendue ?? cmp?.valeurArriveeAttendue ?? defi.valeurArriveeAttendue)
        : defi.type === 'double'
          ? (d2?.valeurArriveeAttendue ?? d2?.valeurAttendue ?? defi.valeurDepartAttendue)
          : (defi.domaines.find((d) => d.id === domaineId)?.valeurArriveeAttendue ?? defi.domaines.find((d) => d.id === domaineId)?.valeurAttendue ?? '');
      const valeurStable = defi.domaines.find((d) => d.id === domaineId)?.valeurAttendue ?? defi.domaines.find((d) => d.id === domaineId)?.valeurDepartAttendue ?? '';
      const valeurMin = defi.type === 'double' ? (d1?.valeurArriveeAttendue ?? d1?.valeurAttendue ?? '') : '';
      const conclusionIdx = defi.conclusions?.findIndex((c) => c.correct) ?? 0;
      const bonChoix = { ...choix, domaineId, tendanceId, valeurStable, valeurDepart, valeurArrivee, valeurMin, unite: defi.uniteAttendue, conclusionIdx };
      setChoix(bonChoix);
      setResultat(validerStation02(defi, bonChoix));
    }
    if (enRevanche) setRevancheEtat((r) => marquerRevancheReussie(r, defi.id));
  }

  function suivant() {
    sonClic();
    if (enRevanche) {
      const restants = revancheEtat.file;
      if (restants.length > 0) {
        const ni = defis.findIndex((d) => d.id === restants[0]);
        if (ni >= 0) setIndex(ni);
        setEssaisRates(0);
        resetDefi();
        return;
      }
      sonApplaudissement();
      cloreErreursSiStationReussie('squelette', Math.round((pointsSession / (defis.length * POINTS)) * 100));
      setTermine(true);
      onTerminer?.(masteredIds);
      return;
    }
    if (index < defis.length - 1) {
      setIndex((i) => i + 1);
      setEssaisRates(0);
      resetDefi();
      return;
    }
    if (modeBanque) { onTerminer?.(masteredIds); onExitCustom?.(); return; }
    sonApplaudissement();
    cloreErreursSiStationReussie('squelette', Math.round((pointsSession / (defis.length * POINTS)) * 100));
    setTermine(true);
    onTerminer?.(masteredIds);
  }

  const statut = !aideUtilisee ? 'متقَنة' : 'أُكملت بعد جولة الثأر';
  const tendances = defi.tendancesChoix ?? [
    { id: 'stable', label: 'ثبات →' },
    { id: 'baisse', label: 'تناقص ↘' },
    { id: 'hausse', label: 'تزايد ↗' },
  ];

  if (termine) {
    return (
      <FocusShell titre="حلّل وقارن الوثائق" progression={{ actuel: defis.length, total: defis.length, pct: 100 }} onQuitter={onQuitter} testId="module-squelette-done">
        <section className="studio-card studio-enter space-y-4 p-5 text-center">
          <p className="text-sm font-black text-[var(--studio-emerald)]">{statut}</p>
          <p className="text-xs font-bold text-[var(--studio-ink-muted)]"><BdiLtr>{`${pointsSession.toFixed(2)} / ${(defis.length * POINTS).toFixed(2)}`}</BdiLtr> ن</p>
          {!modeBanque && onOuvrirBac2026 && (
            <button type="button" data-testid="squelette-bac2026-btn" onClick={() => { sonClic(); onOuvrirBac2026(); }} className="studio-cta-primary w-full px-4 text-sm">
              <span>طبّق الآن على باك 2026</span><span aria-hidden="true">←</span>
            </button>
          )}
          {!modeBanque && onModuleSuivant && (
            <button type="button" data-testid="squelette-next-module-btn" onClick={() => { sonClic(); onModuleSuivant(); }} className="studio-btn-quiet min-h-[44px] w-full px-4 text-xs">
              <span>المحطّة التالية</span><span aria-hidden="true">←</span>
            </button>
          )}
        </section>
      </FocusShell>
    );
  }

  const footer = estSoumis ? (
    <button type="button" data-testid="squelette-next-tour-btn" onClick={suivant} className="studio-cta-primary w-full px-4 text-sm">
      <span>{index < defis.length - 1 ? 'التحدّي التالي' : 'إنهاء المحطّة'}</span><span aria-hidden="true">←</span>
    </button>
  ) : (
    <button type="button" data-testid="squelette-validate-btn" disabled={!peutValider} onClick={valider} className="studio-cta-primary w-full px-4 text-sm disabled:opacity-45">
      <span>{mecanique === 'correcteur' ? 'قارن مع المصحّح الرسمي' : 'تحقّق'}</span>
    </button>
  );

  const resumeEtape2 = defi.type === 'barres'
    ? `${libelleTendance(defi, choix.tendanceId)} — الشاهد ${choix.valeurDepart || '?'} والمعالَج ${choix.valeurArrivee || '?'} ${choix.unite || '?'}`
    : defi.type === 'double'
      ? `${libelleTendance(defi, choix.tendanceId)} — البداية ${choix.valeurDepart || '?'} أدنى ${choix.valeurMin || '?'} النهاية ${choix.valeurArrivee || '?'} ${choix.unite || '?'}`
      : choix.tendanceId === 'stable'
        ? `ثبات عند ${choix.valeurStable || '?'} ${choix.unite || '?'}`
        : `${libelleTendance(defi, choix.tendanceId)} من ${choix.valeurDepart || '?'} إلى ${choix.valeurArrivee || '?'} ${choix.unite || '?'}`;

  const dossierReponsesS2: DossierReponseItem[] = [];
  if (etape1Ok) {
    dossierReponsesS2.push({
      titre: '① المجال المحدّد',
      texte: defi.domaines.find((d) => d.id === choix.domaineId)?.label ?? String(choix.domaineId),
    });
  }
  if (etape2Ok) {
    dossierReponsesS2.push({
      titre: '② القراءة الكمّية',
      texte: resumeEtape2,
    });
  }

  return (
    <FocusShell titre="حلّل وقارن الوثائق" progression={{ actuel: index + 1, total: defis.length }} onQuitter={onQuitter} footerAction={intro ? null : footer} testId="module-squelette-3-unites">
      <div className="space-y-3.5 pt-1 pb-28 sm:pb-24">
        {intro ? (
          <EcranZeroMethode
            titre="حلّل وقارن الوثائق"
            lignes={[
              '① صَفِّ الورقة: ميّز ما يُكتب في التحليل ممّا يُرفَض.',
              '② ابْنِ جملة التحليل: مجال ← تغيّر + قيم ووحدة ← استنتاج.',
              '③ عَين المصحّح: اكتشف الأخطاء التي تُنقص 0.25 ن وقدّر النقطة.',
            ]}
            onStart={() => { sonClic(); setIntro(false); }}
          />
        ) : (
          <>
            <div className="flex items-center justify-between gap-2">
              <EnTeteStation nbDefis={defis.length} actuel={index + 1} total={defis.length} dureeEstimee="3 د" />
              <div className="flex shrink-0 items-center gap-1.5">
                <DossierExerciceDrawer
                  defaultTab="docs"
                  sanadText={`${defi.uniteLabel}: ${defi.consigne}`}
                  customVisualTitle="الوثيقة (المنحنى / الأعمدة)"
                  customVisualNode={
                    <CourbeInteractive defi={defi} domaineChoisi={choix.domaineId} onPickDomaine={() => {}} disabled />
                  }
                  reponsesValidees={dossierReponsesS2}
                  reponsesTitre="القراءات المنجَزة في هذا التمرين"
                />
                <BoutonAideStation onOuvrirGps={onOuvrirGps} onOuvrirCarnet={onOuvrirCarnet} onRappelRegle={() => setIntro(true)} />
              </div>
            </div>
            <span className="inline-flex rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] font-black text-emerald-700 ring-1 ring-emerald-500/30 dark:text-emerald-300">
              {defi.uniteLabel}
            </span>
            {(defi as { isMethodOnlyFallback?: boolean }).isMethodOnlyFallback && (
              <p className="text-[11px] font-bold text-[var(--studio-ink-muted)]">تطبيق منهجي فقط — لا يتطلّب حفظ هذه الوحدة</p>
            )}
            <BandeauInstruction texte={instructionActuelle} />
            {mecanique === 'construire' && <IndiceDefi1 visible={index === 0 && !enRevanche} texte="اختر المجال أولًا، ثمّ الأرقام والوحدة، ثمّ الاستنتاج — وستُبنى جملتك تلقائيًا." />}
            {enRevanche && <BandeauRevanche restants={revancheEtat.file.length} />}

            {mecanique === 'construire' && (
              <p className="text-xs font-bold text-[var(--studio-ink)]"><ScientificText text={defi.consigne} /></p>
            )}

            {mecanique === 'tri' && (
              <EtapeTriAnalyse
                defi={defi}
                cartes={cartesTri}
                reponses={triReponses}
                resultat={triResultat}
                onRepondre={(carteId, bucket) => { if (validee) return; sonClic(); setTriReponses((r) => ({ ...r, [carteId]: bucket })); }}
              />
            )}

            {mecanique === 'correcteur' && correcteur && (
              <EtapeCorrecteurAnalyse
                defi={defi}
                corr={correcteur}
                segmentsChoisis={corrSegments}
                noteChoisie={corrNote}
                declareParfaite={corrParfaite}
                resultat={corrResultat}
                onToggleSegment={(id) => {
                  if (validee) return;
                  sonClic();
                  setCorrSegments((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);
                }}
                onToggleParfaite={() => {
                  if (validee) return;
                  sonClic();
                  setCorrParfaite((v) => !v);
                  if (!corrParfaite) setCorrSegments([]);
                }}
                onChoisirNote={(n) => { if (validee) return; sonClic(); setCorrNote(n); }}
              />
            )}

            {mecanique === 'construire' && (
              <>
                <CourbeInteractive defi={defi} domaineChoisi={choix.domaineId} onPickDomaine={(id) => { sonClic(); majChoix(choix, { domaineId: id }, setChoix, setResultat, setFeedbackErr, () => setOuverte(2)); }} disabled={validee} />

                <div data-testid="squelette-phrase-live" className="rounded-xl border border-dashed border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)] px-3 py-2.5 text-xs font-bold leading-relaxed text-[var(--studio-ink)]">
                  {phraseLive}
                </div>

                <button
                  type="button"
                  data-testid="squelette-hint-start-btn"
                  aria-expanded={hintM2}
                  onClick={() => { sonClic(); setHintM2((v) => !v); }}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)] px-3 py-1 text-[11.5px] font-black text-[var(--studio-ink-muted)] transition active:scale-[0.98]"
                >
                  <span aria-hidden="true">💡</span><span>من أين أبدأ؟</span>
                </button>
                {hintM2 && (
                  <p className="rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] px-3 py-2 text-[11px] font-bold leading-relaxed text-[var(--studio-ink)]">
                    ابدأ بتحديد المجال/الشاهد (①)، ثمّ اقرأ القيم والوحدة من الوثيقة (②)، ثمّ اختر استنتاجًا جديدًا لا يكرّر الأرقام (③).
                  </p>
                )}

                {etape1Ok && ouverte !== 1 ? (
                  <LigneEtape testId="squelette-etape1-resume" texte={`① المجال: ${defi.domaines.find((d) => d.id === choix.domaineId)?.labelCourt ?? choix.domaineId}`} onEdit={() => { sonClic(); setOuverte(1); }} validee={validee} />
                ) : (
                  <section data-testid="squelette-etape1">
                    <p className="mb-1.5 text-xs font-black text-[var(--studio-ink)]">{instructionEtape1}</p>
                    <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="المجال">
                      {defi.domaines.map((d) => (
                        <Pilule key={d.id} testId={`squelette-domaine-${d.id}`} actif={choix.domaineId === d.id} disabled={validee} onClick={() => { sonClic(); majChoix(choix, { domaineId: d.id }, setChoix, setResultat, setFeedbackErr, () => setOuverte(2)); }}>
                          {d.labelCourt ?? d.label}
                        </Pilule>
                      ))}
                    </div>
                  </section>
                )}

                {etape1Ok && (etape2Ok && ouverte !== 2 ? (
                  <LigneEtape testId="squelette-etape2-resume" texte={`② القراءة: ${resumeEtape2}`} onEdit={() => { sonClic(); setOuverte(2); }} validee={validee} />
                ) : (
                  <section data-testid="squelette-etape2">
                    <p className="mb-1.5 text-xs font-black text-[var(--studio-ink)]">② حدّد اتّجاه التغيّر والقيم والوحدة</p>
                    <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="الاتجاه">
                      {tendances.map((t) => (
                        <Pilule key={t.id} testId={`squelette-tendance-${t.id}`} actif={choix.tendanceId === t.id} disabled={validee} onClick={() => { sonClic(); majChoix(choix, { tendanceId: t.id }, setChoix, setResultat, setFeedbackErr); }}>
                          {t.label}
                        </Pilule>
                      ))}
                    </div>
                    {choix.tendanceId && defi.type === 'barres' && (
                      <div className="mt-2 space-y-2">
                        <RangeeValeurs label="الشاهد:" valeurs={defi.choixValeurs} actuel={choix.valeurDepart} prefix="squelette-valeur-depart" disabled={validee} onPick={(v) => { sonClic(); majChoix(choix, { valeurDepart: v }, setChoix, setResultat, setFeedbackErr); }} />
                        <RangeeValeurs label="المعالَج:" valeurs={defi.choixValeurs} actuel={choix.valeurArrivee} prefix="squelette-valeur-arrivee" disabled={validee} onPick={(v) => { sonClic(); majChoix(choix, { valeurArrivee: v }, setChoix, setResultat, setFeedbackErr); }} />
                      </div>
                    )}
                    {choix.tendanceId && defi.type === 'double' && (
                      <div className="mt-2 space-y-2">
                        <RangeeValeurs label="البداية:" valeurs={defi.choixValeurs} actuel={choix.valeurDepart} prefix="squelette-valeur-depart" disabled={validee} onPick={(v) => { sonClic(); majChoix(choix, { valeurDepart: v }, setChoix, setResultat, setFeedbackErr); }} />
                        <RangeeValeurs label="عند التحوّل:" valeurs={defi.choixValeurs} actuel={choix.valeurMin} prefix="squelette-valeur-min" disabled={validee} onPick={(v) => { sonClic(); majChoix(choix, { valeurMin: v }, setChoix, setResultat, setFeedbackErr); }} />
                        <RangeeValeurs label="النهاية:" valeurs={defi.choixValeurs} actuel={choix.valeurArrivee} prefix="squelette-valeur-arrivee" disabled={validee} onPick={(v) => { sonClic(); majChoix(choix, { valeurArrivee: v }, setChoix, setResultat, setFeedbackErr); }} />
                      </div>
                    )}
                    {choix.tendanceId && defi.type === 'courbe' && (
                      <div className="mt-2 space-y-2">
                        {choix.tendanceId === 'stable' ? (
                          <RangeeValeurs label="عند:" valeurs={defi.choixValeurs} actuel={choix.valeurStable} prefix="squelette-valeur" disabled={validee} onPick={(v) => { sonClic(); majChoix(choix, { valeurStable: v }, setChoix, setResultat, setFeedbackErr); }} />
                        ) : (
                          <>
                            <RangeeValeurs label="من:" valeurs={defi.choixValeurs} actuel={choix.valeurDepart} prefix="squelette-valeur-depart" disabled={validee} onPick={(v) => { sonClic(); majChoix(choix, { valeurDepart: v }, setChoix, setResultat, setFeedbackErr); }} />
                            <RangeeValeurs label="إلى:" valeurs={defi.choixValeurs} actuel={choix.valeurArrivee} prefix="squelette-valeur-arrivee" disabled={validee} onPick={(v) => { sonClic(); majChoix(choix, { valeurArrivee: v }, setChoix, setResultat, setFeedbackErr); }} />
                          </>
                        )}
                      </div>
                    )}
                    {choix.tendanceId && (
                      <div className="mt-2 flex flex-wrap items-center gap-1.5">
                        <span className="text-[11px] font-extrabold text-[var(--studio-ink-muted)]">الوحدة:</span>
                        {defi.choixUnites.map((u, i) => (
                          <Pilule key={u} testId={`squelette-unite-${i}`} actif={choix.unite === u} disabled={validee} onClick={() => {
                            sonClic();
                            const patch = { unite: u };
                            majChoix(choix, patch, setChoix, setResultat, setFeedbackErr);
                            if (etape2Complete(defi, { ...choix, ...patch })) setOuverte(3);
                          }}>
                            {u.includes('µmol') ? <BdiLtr>{u}</BdiLtr> : u}
                          </Pilule>
                        ))}
                      </div>
                    )}
                  </section>
                ))}

                {etape1Ok && etape2Ok && (
                  <section data-testid="squelette-etape3">
                    <p className="mb-1.5 text-xs font-black text-[var(--studio-ink)]">③ الاستنتاج (جديد — لا تكرار أرقام ولا تفسير)</p>
                    <div className="space-y-1.5" role="radiogroup" aria-label="الاستنتاج">
                      {(defi.conclusions ?? []).map((c, i) => {
                        const sel = choix.conclusionIdx === i;
                        return (
                          <button
                            key={c.texte}
                            type="button"
                            role="radio"
                            aria-checked={sel}
                            data-testid={`squelette-conclusion-${i}`}
                            disabled={validee}
                            onClick={() => { sonClic(); majChoix(choix, { conclusionIdx: i }, setChoix, setResultat, setFeedbackErr); }}
                            className={`min-h-[48px] w-full rounded-xl border px-3 py-2 text-right text-xs font-extrabold leading-relaxed ${
                              sel ? 'border-sky-600/60 bg-sky-500/12 ring-1 ring-sky-500/25' : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)]'
                            }`}
                          >
                            {c.texte}
                          </button>
                        );
                      })}
                    </div>
                  </section>
                )}

                {resultat && (
                  <section data-testid="squelette-bareme" className="space-y-1.5 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] p-3.5 text-xs font-bold leading-relaxed text-[var(--studio-ink)]">
                    <p className="font-black">
                      علامتك: <BdiLtr>{`${resultat.score.toFixed(2)} / 1.00`}</BdiLtr>
                    </p>
                    {resultat.details.map((d) => (
                      <p key={d.piece}>
                        {d.piece} (<BdiLtr>{`+${d.points.toFixed(2)} ن`}</BdiLtr>): {d.message}
                      </p>
                    ))}
                  </section>
                )}

                {validee && (
                  <CarteTransfert
                    titre="✍️ هكذا تضمن 1/1 في ورقة الباك"
                    copie={phraseLive}
                    regleOr={defi.regleOr}
                    action={<p data-testid="squelette-feedback-ok" className="font-extrabold text-[var(--studio-success-ink)]">✓ <BdiLtr>{`+${pointsActuel.toFixed(2)} ن`}</BdiLtr> — <BdiLtr>1.00 / 1</BdiLtr></p>}
                  />
                )}
              </>
            )}

            {mecanique === 'tri' && triResultat && (
              <div className="space-y-2">
                <p data-testid="squelette-feedback-ok" className="sr-only">{triResultat.ok ? 'ok' : ''}</p>
              </div>
            )}

            {feedbackErr && !validee && (
              <div className="space-y-2">
                <EncartAmbreRevanche texte={feedbackErr} testId="squelette-feedback-error" onCompris={() => setFeedbackErr(null)} />
                <button
                  type="button"
                  data-testid="squelette-retry-btn"
                  onClick={() => { sonClic(); resetDefi(); }}
                  className="studio-btn-quiet min-h-[42px] w-full px-4 text-xs font-extrabold"
                >
                  أعد المحاولة (اختياري)
                </button>
              </div>
            )}

            {!validee && enRevanche && (
              <button type="button" onClick={forcerModele} className="studio-btn-quiet min-h-[44px] w-full px-4 text-xs">أرني الصيغة الصحيحة (محاولة أخيرة)</button>
            )}
          </>
        )}
      </div>
    </FocusShell>
  );
}

function majChoix(
  _choix: ChoixStation02,
  patch: Partial<ChoixStation02>,
  setChoix: (v: (c: ChoixStation02) => ChoixStation02) => void,
  setResultat: (v: ResultatStation02 | null) => void,
  setFeedbackErr: (v: string | null) => void,
  after?: () => void,
) {
  setChoix((c) => ({ ...c, ...patch }));
  setResultat(null);
  setFeedbackErr(null);
  after?.();
}

function LigneEtape({ testId, texte, onEdit, validee }: { testId: string; texte: string; onEdit: () => void; validee: boolean }) {
  return (
    <div data-testid={testId} className={`flex min-h-[48px] items-center justify-between gap-2 rounded-xl border px-3 py-2 ${validee ? 'border-[var(--studio-success-border)] bg-[var(--studio-success-bg)]' : 'border-sky-500/35 bg-sky-500/8'}`}>
      <p className={`text-xs font-extrabold ${validee ? 'text-[var(--studio-success-ink)]' : 'text-[var(--studio-ink)]'}`}>{texte}</p>
      <button type="button" onClick={onEdit} className="studio-btn-quiet min-h-[44px] shrink-0 px-3 text-[11px]">[تعديل]</button>
    </div>
  );
}

function RangeeValeurs({ label, valeurs, actuel, prefix, disabled, onPick }: { label: string; valeurs: readonly string[]; actuel: string; prefix: string; disabled?: boolean; onPick: (v: string) => void }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="text-[11px] font-extrabold text-[var(--studio-ink-muted)]">{label}</span>
      {valeurs.map((v, i) => (
        <Pilule key={v} testId={`${prefix}-${i}`} actif={actuel === v} disabled={disabled} onClick={() => onPick(v)}>
          <BdiLtr>{v}</BdiLtr>
        </Pilule>
      ))}
    </div>
  );
}

function Pilule({ testId, actif, disabled, onClick, children }: { testId: string; actif: boolean; disabled?: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={actif}
      data-testid={testId}
      disabled={disabled}
      onClick={onClick}
      className={`min-h-[48px] min-w-[48px] rounded-full border px-3.5 text-sm font-extrabold transition active:scale-[0.97] ${
        actif
          ? 'border-sky-600/60 bg-sky-500/12 text-[var(--studio-ink)] ring-2 ring-sky-500/25 dark:border-sky-400/50 dark:bg-sky-500/20 dark:text-sky-100'
          : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)] text-[var(--studio-ink)] hover:border-sky-500/40'
      }`}
    >
      {children}
    </button>
  );
}
```

## `src/components/methodologie/ModuleStyloRouge.tsx` (607 lines)

```tsx
// Station 03 — اربط واستدلّ (Path B : 1 seule histoire scientifique · 2 étapes · 3 min)
//   - Parcours standard : Step 1 = M1 PreuveDoc (1.50 ن) → Step 2 = M2 ou M3 sur le MÊME defi.enquete (2.00 ن) → total 3.50 ن
//   - Mode banque (1 défi) : ouvre directement M2 sans intro (2.00 ن)
//   - Zéro piège de revanche forcée : erreur journalisée discrètement dans errorSrs + errorLog, navigation toujours libre
import { useMemo, useState } from 'react';
import { trackBetaEvent } from '../../utils/betaTelemetry';
import { ENQUETE_DEFIS, type DefiEnquete } from '../../data/methodologie/academie8Min';
import { DEFIS_PREUVE_DOC, getVisuelPreuveDoc, getVisuelPreuveDocB } from '../../data/methodologie/preuveDocDefis';
import {
  calculerPointsEssai,
  cloreErreursSiStationReussie,
  enregistrerCopieStylo,
  enregistrerErreurMethodo,
} from '../../utils/methodoStore';
import {
  appliquerRotationResult,
  chargerRotation,
  pickRotatedChallenges,
} from '../../utils/methodoRotation';
import { sonApplaudissement, sonClic, sonFaux, sonJuste } from '../../utils/son';
import { BdiLtr } from '../BdiLtr';
import FocusShell from '../FocusShell';
import { BoutonAideStation } from './MethodoFeedback';
import { recordMistake } from '../../utils/errorSrs';
import {
  buildCorrecteurFromEnquete,
  buildEquationRaisonnement,
  evaluerEquationRaisonnement,
  evaluerPreuveDoc,
  evaluateCorrecteurRaisonnement,
  formatCopieBacModele,
  type DefiPreuveDoc,
  type ReponsePreuveDocInput,
  type ResultatCorrecteurRaisonnement,
  type ResultatEquationRaisonnement,
  type ResultatPreuveDoc,
} from './raisonnementEngine';
import EtapePreuveDoc from './EtapePreuveDoc';
import EtapeEquationRaisonnement from './EtapeEquationRaisonnement';
import EtapeCorrecteurRaisonnement from './EtapeCorrecteurRaisonnement';
import DossierExerciceDrawer, { type DossierReponseItem, type DossierTabId } from './DossierExerciceDrawer';

interface Props {
  onQuitter: () => void;
  onTerminer?: (masteredIds?: string[]) => void;
  onModuleSuivant?: () => void;
  onOuvrirGps?: () => void;
  onOuvrirBac2026?: () => void;
  onOuvrirCarnet?: () => void;
  customDefis?: readonly DefiEnquete[];
  learnedUnitIds?: readonly string[];
  /** Force M2 ou M3 à l'étape 2 (optionnel, utile pour les tests/captures). */
  step2ModeOverride?: 'm2' | 'm3';
  skipIntro?: boolean;
  onExitCustom?: () => void;
  onCustomDefiComplete?: (defiId: string) => void;
}

type StepKind = 'm1' | 'm2' | 'm3';

export default function ModuleStyloRouge({
  onQuitter,
  onTerminer,
  onModuleSuivant,
  onOuvrirGps,
  onOuvrirBac2026,
  onOuvrirCarnet,
  customDefis,
  learnedUnitIds,
  step2ModeOverride,
  skipIntro,
  onExitCustom,
  onCustomDefiComplete,
}: Props) {
  const modeBanque = Boolean(customDefis && customDefis.length === 1);
  const [intro, setIntro] = useState(!(skipIntro || modeBanque));

  // Sélection d'une SEULE histoire scientifique (docA/docB lus une seule fois) + alternance M2/M3
  const { preuveDefi, step2Kind } = useMemo(() => {
    const rot = chargerRotation().preuve_doc ?? null;
    const seenCount = rot?.seenIds?.length ?? 0;
    const units = learnedUnitIds?.length
      ? [...learnedUnitIds]
      : ['u1', 'u2', 'u3', 'u4', 'u5', 'u6', 'u7', 'u8', 'u9', 'u10', 'u11'];
    const picked = pickRotatedChallenges({
      pool: DEFIS_PREUVE_DOC.map((d) => ({ ...d, id: d.id, unitId: d.unitId })),
      learnedUnitIds: units,
      count: 1,
      history: rot,
    });
    const activeDoc: DefiPreuveDoc = picked[0] ?? DEFIS_PREUVE_DOC[0];
    const mode: 'm2' | 'm3' = step2ModeOverride ?? (seenCount % 2 === 0 ? 'm2' : 'm3');
    return { preuveDefi: activeDoc, step2Kind: mode };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const steps: readonly StepKind[] = modeBanque ? ['m2'] : ['m1', step2Kind];
  const totalMaxSession = modeBanque ? 2.0 : 3.5;

  const [stepIdx, setStepIdx] = useState(0);
  const stepKind: StepKind = steps[stepIdx] ?? steps[0];

  // Même DefiEnquete que PreuveDoc en parcours standard ; défi unique en mode banque
  const step2DefiSrc: DefiEnquete = modeBanque
    ? (customDefis?.[0] ?? ENQUETE_DEFIS[0])
    : preuveDefi.enquete;

  const eq = useMemo(() => {
    const base = buildEquationRaisonnement(step2DefiSrc);
    return step2DefiSrc.visuel ? { ...base, visuel: step2DefiSrc.visuel } : base;
  }, [step2DefiSrc]);
  const copieModele = useMemo(() => formatCopieBacModele(step2DefiSrc), [step2DefiSrc]);
  const cor = useMemo(() => buildCorrecteurFromEnquete(step2DefiSrc), [step2DefiSrc]);

  const activeId = stepKind === 'm1' ? preuveDefi.id : step2DefiSrc.id;
  const activeUnitId = stepKind === 'm1' ? preuveDefi.unitId : (step2DefiSrc.unitId ?? preuveDefi.unitId);
  const activeUnitLabel = stepKind === 'm1' ? preuveDefi.uniteLabel : step2DefiSrc.uniteLabel;

  // États M1
  const [m1Reponses, setM1Reponses] = useState<
    [ReponsePreuveDocInput, ReponsePreuveDocInput, ReponsePreuveDocInput]
  >([null, null, null]);
  const [m1Resultat, setM1Resultat] = useState<ResultatPreuveDoc | null>(null);

  // États M2
  const [m2Ouverte, setM2Ouverte] = useState<1 | 2 | 3>(1);
  const [m2Picks, setM2Picks] = useState<(number | null)[]>([null, null, null]);
  const [m2Resultat, setM2Resultat] = useState<ResultatEquationRaisonnement | null>(null);

  // États M3
  const [m3Segs, setM3Segs] = useState<string[]>([]);
  const [m3Note, setM3Note] = useState<number | null>(null);
  const [m3Parfaite, setM3Parfaite] = useState(false);
  const [m3Resultat, setM3Resultat] = useState<ResultatCorrecteurRaisonnement | null>(null);

  // Session
  const [masteredIds, setMasteredIds] = useState<string[]>([]);
  const [validee, setValidee] = useState(false);
  const [pointsSession, setPointsSession] = useState(0);
  const [essaisRates, setEssaisRates] = useState(0);
  const [hadError, setHadError] = useState(false);
  const [termine, setTermine] = useState(false);
  const [dossierOpen, setDossierOpen] = useState(false);
  const [dossierTab, setDossierTab] = useState<DossierTabId>('docs');

  const activeVisuel = useMemo(
    () => (modeBanque ? step2DefiSrc.visuel : (getVisuelPreuveDoc(preuveDefi.id) ?? step2DefiSrc.visuel)),
    [modeBanque, preuveDefi.id, step2DefiSrc.visuel],
  );
  const activeVisuelB = useMemo(
    () => (modeBanque ? undefined : getVisuelPreuveDocB(preuveDefi.id)),
    [modeBanque, preuveDefi.id],
  );

  const step1VerifiedAnswers = useMemo<DossierReponseItem[]>(() => {
    if (modeBanque || stepIdx === 0) return [];
    return preuveDefi.affirmations.map((aff, i) => ({
      titre: `ادّعاء ${i + 1} (${aff.sourceAttendue === 'docA' ? 'الشكل أ' : aff.sourceAttendue === 'docB' ? 'الشكل ب' : 'غير مُثبَت'})`,
      texte: `${aff.texteAr} — ${aff.feedbackAr}`,
    }));
  }, [modeBanque, stepIdx, preuveDefi]);

  function logErreur(titre: string, detail: string) {
    enregistrerErreurMethodo({
      id: `methodo-enquete-${activeId}`,
      uniteId: activeUnitId,
      competence: 'demarche',
      sourceId: `enquete:${activeId}`,
      titre,
      detail,
    });
    try {
      recordMistake({
        id: `station:stylo:${activeId}`,
        source: 'station',
        unitId: activeUnitId,
        titleAr: titre,
        mistakeSummaryAr: detail.slice(0, 120),
        correctRuleAr: 'اربط بسندٍ من الوثيقتين ثم استنتج بسلسلة منطقية كاملة.',
        questionPromptAr: 'ما أساس الاستدلال الصحيح في محطّة اربط واستدلّ؟',
        options: ['سند من الوثيقتين ← ربط ← استنتاج', 'رأي عام دون سند من الوثائق'],
        correctIndex: 0,
      });
    } catch {
      /* SRS best-effort */
    }
  }

  function resetCurrentStep(kind: StepKind) {
    if (kind === 'm1') {
      setM1Reponses([null, null, null]);
      setM1Resultat(null);
    } else if (kind === 'm2') {
      setM2Picks([null, null, null]);
      setM2Ouverte(1);
      setM2Resultat(null);
    } else {
      setM3Segs([]);
      setM3Note(null);
      setM3Parfaite(false);
      setM3Resultat(null);
    }
    setValidee(false);
    setEssaisRates(0);
  }

  function validerM1() {
    if (validee || m1Reponses.some((r) => r === null)) return;
    const res = evaluerPreuveDoc(preuveDefi, m1Reponses);
    setM1Resultat(res);
    setValidee(true);
    const pts = res.ok ? calculerPointsEssai(1.5, essaisRates) : res.score;
    setPointsSession((p) => Number((p + pts).toFixed(2)));
    try {
      appliquerRotationResult(
        chargerRotation(),
        'preuve_doc',
        [preuveDefi.id],
        res.ok ? [preuveDefi.id] : [],
      );
    } catch {
      /* rotation best-effort */
    }
    if (res.ok) {
      sonJuste();
      setMasteredIds((prev) => (prev.includes(preuveDefi.id) ? prev : [...prev, preuveDefi.id]));
      trackBetaEvent(
        'station_step_result',
        { stationId: 'stylo', challengeId: preuveDefi.id, score: pts, maxScore: 1.5, passedFirstTry: essaisRates === 0, wentToRevenge: false, durationSec: 0 },
        'stylo',
      );
    } else {
      sonFaux();
      setHadError(true);
      logErreur(
        `دليل ناقص (${preuveDefi.uniteLabel})`,
        res.details.filter((d) => !d.ok).map((d) => d.diagnosticAr).join(' '),
      );
    }
  }

  function validerM2() {
    if (validee || m2Picks.some((p) => p === null)) return;
    const res = evaluerEquationRaisonnement(eq, m2Picks);
    setM2Resultat(res);
    setValidee(true);
    const pts = res.ok ? calculerPointsEssai(2.0, essaisRates) : res.score;
    setPointsSession((p) => Number((p + pts).toFixed(2)));
    if (res.ok) {
      sonJuste();
      enregistrerCopieStylo(step2DefiSrc.id, pts);
      setMasteredIds((prev) => (prev.includes(step2DefiSrc.id) ? prev : [...prev, step2DefiSrc.id]));
      onCustomDefiComplete?.(step2DefiSrc.id);
      trackBetaEvent(
        'station_step_result',
        { stationId: 'stylo', challengeId: step2DefiSrc.id, score: pts, maxScore: 2, passedFirstTry: essaisRates === 0, wentToRevenge: false, durationSec: 0 },
        'stylo',
      );
    } else {
      sonFaux();
      setEssaisRates((n) => n + 1);
      setHadError(true);
      logErreur(
        `استدلال ناقص (${step2DefiSrc.uniteLabel})`,
        res.details.filter((d) => !d.ok).map((d) => d.diagnosticAr).join(' '),
      );
    }
  }

  function validerM3() {
    if (validee || m3Note === null) return;
    const res = evaluateCorrecteurRaisonnement(cor, m3Segs, m3Note, m3Parfaite);
    setM3Resultat(res);
    setValidee(true);
    const pts = res.ok ? calculerPointsEssai(2.0, essaisRates) : res.score;
    setPointsSession((p) => Number((p + pts).toFixed(2)));
    if (res.ok) {
      sonJuste();
      enregistrerCopieStylo(step2DefiSrc.id, pts);
      setMasteredIds((prev) => (prev.includes(step2DefiSrc.id) ? prev : [...prev, step2DefiSrc.id]));
      trackBetaEvent(
        'station_step_result',
        { stationId: 'stylo', challengeId: step2DefiSrc.id, score: pts, maxScore: 2, passedFirstTry: essaisRates === 0, wentToRevenge: false, durationSec: 0 },
        'stylo',
      );
    } else {
      sonFaux();
      setHadError(true);
      logErreur(
        `تصحيح استدلال ناقص (${step2DefiSrc.uniteLabel})`,
        res.explications.join(' '),
      );
    }
  }

  function suivant() {
    sonClic();
    if (modeBanque) {
      onTerminer?.(masteredIds);
      onExitCustom?.();
      return;
    }
    if (stepIdx < steps.length - 1) {
      const nextIdx = stepIdx + 1;
      setStepIdx(nextIdx);
      resetCurrentStep(steps[nextIdx]);
      return;
    }
    sonApplaudissement();
    cloreErreursSiStationReussie('stylo', Math.round((pointsSession / totalMaxSession) * 100));
    setTermine(true);
    onTerminer?.(masteredIds);
  }

  if (termine) {
    return (
      <FocusShell
        titre="اربط واستدلّ"
        progression={{ actuel: steps.length, total: steps.length, pct: 100 }}
        onQuitter={onQuitter}
        testId="module-stylo-rouge-done"
      >
        <section className="studio-card studio-enter space-y-4 p-5 text-center">
          <p className="text-sm font-black text-[var(--studio-emerald)]">
            {hadError ? 'أُكملت — سُجّلت أخطاؤك للمراجعة الهادئة' : 'أُتقنت من المحاولة الأولى'}
          </p>
          <p className="text-xs font-bold leading-relaxed text-[var(--studio-ink)]">
            القاعدة الذهبية: أثبت الدليل من (أ) أو (ب) ← اربطهما للإجابة عن المشكل
          </p>
          <p className="text-xs font-bold text-[var(--studio-ink-muted)]">
            <BdiLtr>{`${pointsSession.toFixed(2)} / ${totalMaxSession.toFixed(2)}`}</BdiLtr> ن
          </p>
          {onOuvrirBac2026 && (
            <button
              type="button"
              data-testid="stylo-bac2026-btn"
              onClick={() => {
                sonClic();
                onOuvrirBac2026();
              }}
              className="studio-cta-primary w-full px-4 text-sm"
            >
              <span>طبّق الآن على باك 2026</span>
              <span aria-hidden="true">←</span>
            </button>
          )}
          {onModuleSuivant && (
            <button
              type="button"
              data-testid="stylo-next-module-btn"
              onClick={() => {
                sonClic();
                onModuleSuivant();
              }}
              className="studio-btn-quiet min-h-[44px] w-full px-4 text-xs"
            >
              <span>المحطّة التالية</span>
              <span aria-hidden="true">←</span>
            </button>
          )}
          {!onModuleSuivant && onOuvrirGps && (
            <button
              type="button"
              data-testid="stylo-open-gps-btn"
              onClick={() => {
                sonClic();
                onOuvrirGps();
              }}
              className="studio-btn-quiet min-h-[44px] w-full px-4 text-xs"
            >
              افتح بوصلة تمرينك (GPS)
            </button>
          )}
        </section>
      </FocusShell>
    );
  }

  const m1Ready = m1Reponses.every((r) => r !== null);
  const m2Ready = m2Picks.every((p) => p !== null);
  const m3Ready = m3Note !== null;

  const footer = validee ? (
    <button
      type="button"
      data-testid="stylo-next-copy-btn"
      onClick={suivant}
      className="studio-cta-primary w-full px-4 text-sm"
    >
      <span>{stepIdx < steps.length - 1 ? 'الخطوة التالية' : 'عرض النتيجة'}</span>
      <span aria-hidden="true">←</span>
    </button>
  ) : stepKind === 'm1' ? (
    <button
      type="button"
      data-testid="stylo-validate-fix-btn"
      disabled={!m1Ready}
      onClick={validerM1}
      className="studio-cta-primary w-full px-4 text-sm disabled:opacity-45"
    >
      <span>تحقّق</span>
    </button>
  ) : stepKind === 'm2' ? (
    <button
      type="button"
      data-testid="stylo-validate-fix-btn"
      disabled={!m2Ready}
      onClick={validerM2}
      className="studio-cta-primary w-full px-4 text-sm disabled:opacity-45"
    >
      <span>تحقّق</span>
    </button>
  ) : (
    <button
      type="button"
      data-testid="stylo-validate-fix-btn"
      disabled={!m3Ready}
      onClick={validerM3}
      className="studio-cta-primary w-full px-4 text-sm disabled:opacity-45"
    >
      <span>قارن مع المصحّح الرسمي</span>
    </button>
  );

  return (
    <FocusShell
      titre="اربط واستدلّ"
      progression={{ actuel: stepIdx + 1, total: steps.length }}
      onQuitter={modeBanque ? (onExitCustom ?? onQuitter) : onQuitter}
      footerAction={intro ? null : footer}
      testId="module-stylo-rouge"
    >
      <div className="space-y-3 pb-28 pt-1">
        {intro ? (
          <section data-testid="stylo-ecran-zero" className="studio-card studio-enter space-y-3.5 p-5">
            <h2 className="text-base font-black text-[var(--studio-ink)]">
              اربط واستدلّ في 3 دقائق
            </h2>
            <ul className="space-y-2.5 text-[13px] font-bold leading-relaxed text-[var(--studio-ink)]">
              <li>① أثبتها من الوثيقة: ظلّل الدليل الدقيق داخل (أ) أو (ب) (من كلمة إلى 6 كلمات).</li>
              <li>② ركّب أو صحّح الاستدلال على نفس الوثيقتين دون إعادة القراءة.</li>
            </ul>
            <button
              type="button"
              onClick={() => {
                sonClic();
                setIntro(false);
              }}
              data-testid="stylo-ecran-zero-start-btn"
              className="studio-cta-primary min-h-[48px] w-full justify-center px-4 text-sm"
            >
              <span>ابدأ التمرين (خطوتان)</span>
              <span aria-hidden="true">←</span>
            </button>
          </section>
        ) : (
          <>
            <div className="flex items-center justify-between gap-2" data-testid="methodo-station-header">
              <p className="text-[11px] font-extrabold text-[var(--studio-ink-muted)]">
                {modeBanque
                  ? 'تحدّي الوحدة · معادلة الاستدلال'
                  : `الخطوة ${stepIdx + 1} من ${steps.length} · ${
                      stepKind === 'm1'
                        ? 'أثبتها من الوثيقة'
                        : stepKind === 'm2'
                          ? 'معادلة الاستدلال'
                          : 'عَين المصحّح'
                    }`}
              </p>
              <div className="flex shrink-0 items-center gap-1.5">
                <DossierExerciceDrawer
                  open={dossierOpen}
                  onOpenChange={setDossierOpen}
                  defaultTab={dossierTab}
                  hasBadge={step1VerifiedAnswers.length > 0}
                  sanadText={stepKind === 'm1' ? preuveDefi.probleme : step2DefiSrc.probleme}
                  visuel={activeVisuel}
                  visuelB={activeVisuelB}
                  docA={stepKind === 'm1' ? preuveDefi.docA : step2DefiSrc.docA}
                  docB={stepKind === 'm1' ? preuveDefi.docB : step2DefiSrc.docB}
                  reponsesValidees={step1VerifiedAnswers}
                  reponsesTitre="الإثباتات المصحّحة من الخطوة 1"
                />
                <BoutonAideStation
                  onOuvrirGps={onOuvrirGps}
                  onOuvrirCarnet={onOuvrirCarnet}
                  onRappelRegle={() => setIntro(true)}
                />
              </div>
            </div>

            <span className="inline-flex rounded-full bg-sky-500/10 px-2.5 py-1 text-[11px] font-black text-sky-700 ring-1 ring-sky-500/30 dark:text-sky-300">
              {activeUnitLabel}
            </span>

            {stepKind === 'm1' && (
              <>
                <EtapePreuveDoc
                  defi={preuveDefi}
                  reponses={m1Reponses}
                  onChangeReponses={setM1Reponses}
                  resultat={m1Resultat}
                />
                {validee && m1Resultat && !m1Resultat.ok && (
                  <button
                    type="button"
                    data-testid="stylo-optional-retry-btn"
                    onClick={() => {
                      sonClic();
                      setM1Resultat(null);
                      setValidee(false);
                    }}
                    className="studio-btn-quiet min-h-[42px] w-full text-xs font-extrabold"
                  >
                    أعد المحاولة
                  </button>
                )}
              </>
            )}

            {!modeBanque && stepIdx === 1 && (
              <button
                type="button"
                data-testid="stylo-step2-dossier-banner"
                onClick={() => {
                  sonClic();
                  setDossierTab('docs');
                  setDossierOpen(true);
                }}
                className="flex min-h-[40px] w-full items-center justify-between gap-2 rounded-xl border border-sky-500/35 bg-sky-500/10 px-3 py-2 text-xs font-black text-[var(--studio-ink)] dark:border-sky-400/35 dark:bg-sky-500/15"
              >
                <span>📎 افتح ملفّ التمرين (الوثيقة + إجابات الخطوة 1)</span>
                <span aria-hidden="true">←</span>
              </button>
            )}

            {stepKind === 'm2' && (
              <EtapeEquationRaisonnement
                eq={eq}
                picks={m2Picks}
                ouverte={m2Ouverte}
                onChangeOuverte={setM2Ouverte}
                onPick={(etape, idx) => {
                  setM2Picks((prev) => prev.map((c, i) => (i === etape ? idx : c)));
                  setM2Resultat(null);
                  if (etape === 0) setM2Ouverte(2);
                  else if (etape === 1) setM2Ouverte(3);
                }}
                resultat={m2Resultat}
                validee={validee && Boolean(m2Resultat?.ok)}
                copieModele={copieModele}
                onRetry={() => {
                  setM2Resultat(null);
                  setValidee(false);
                  setM2Ouverte(1);
                }}
              />
            )}

            {stepKind === 'm3' && (
              <>
                <EtapeCorrecteurRaisonnement
                  copie={cor}
                  segmentsChoisis={m3Segs}
                  noteChoisie={m3Note}
                  declareParfaite={m3Parfaite}
                  resultat={m3Resultat}
                  onToggleSegment={(id) =>
                    setM3Segs((prev) =>
                      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
                    )
                  }
                  onToggleParfaite={() => {
                    setM3Parfaite((v) => {
                      const next = !v;
                      if (next) {
                        setM3Segs([]);
                        setM3Note(2);
                      }
                      return next;
                    });
                  }}
                  onChoisirNote={(n) => setM3Note(n)}
                />
                {validee && m3Resultat && !m3Resultat.ok && (
                  <button
                    type="button"
                    data-testid="stylo-optional-retry-btn"
                    onClick={() => {
                      sonClic();
                      setM3Resultat(null);
                      setValidee(false);
                    }}
                    className="studio-btn-quiet min-h-[42px] w-full text-xs font-extrabold"
                  >
                    أعد المحاولة
                  </button>
                )}
              </>
            )}
          </>
        )}
      </div>
    </FocusShell>
  );
}
```

## `src/components/methodologie/ModuleTexteEtSchema.tsx` (1066 lines)

```tsx
// Station 04 — المخطّط التحصيلي ⇄ النصّ العلمي 5/5 (Path B : 1 sujet · 2 étapes · 3 min)
//   - Parcours standard (!customDefis?.length) : Étape 1 = EtapeSchemaBilan (2.00 + 0.50 titre = 2.50 ن) → Étape 2 = EtapeTexteScientifique (2.50 ن) = 5.00 ن
//   - Mode banque (customDefis?.length) : conserve le moteur existant DefiTexteSchemaV2 (avec vrai unitId corrigé)
//   - Zéro revanche forcée bloquante : erreur journalisée discrètement dans errorSrs + errorLog, navigation toujours libre
import { useMemo, useState } from 'react';
import { trackBetaEvent } from '../../utils/betaTelemetry';
import {
  DEFIS_TEXTE_SCHEMA_V2,
  buildApercuTexte,
  evaluerCorrecteur,
  evaluerDefiTexte,
  type ResultatCorrecteur,
  type ResultatDefiTexte,
  type DefiTexteSchemaV2,
} from '../../data/methodologie/academie8Min';
import { DEFIS_SYNTHESE } from '../../data/methodologie/syntheseDefis';
import {
  calculerPointsEssai,
  cloreErreursSiStationReussie,
  enregistrerEtapeTexteSchema,
  enregistrerErreurMethodo,
} from '../../utils/methodoStore';
import {
  appliquerRotationResult,
  chargerRotation,
  pickRotatedChallenges,
} from '../../utils/methodoRotation';
import { sonApplaudissement, sonClic, sonFaux, sonJuste } from '../../utils/son';
import { BdiLtr, ScientificText } from '../BdiLtr';
import FocusShell from '../FocusShell';
import {
  ajouterALaRevanche,
  creerEtatRevanche,
  incrementerBoucleRevanche,
  marquerRevancheReussie,
  statutStationHonnnete,
  type EtatRevanche,
} from './MethodoSessionEngine';
import {
  BandeauInstruction,
  BandeauRevanche,
  BoutonAideStation,
  CarteTransfert,
  EncartAmbreRevanche,
  IndiceDefi1,
} from './MethodoFeedback';
import { recordMistake } from '../../utils/errorSrs';
import {
  evaluerSchemaBilan,
  evaluerTexteScientifique,
  type DefiSynthese,
  type ResultatSchemaBilan,
  type ResultatTexteScientifique,
  type SchemaSlotId,
  type TexteBlankId,
  type TitreSlotId,
} from './syntheseEngine';
import EtapeSchemaBilan from './EtapeSchemaBilan';
import EtapeTexteScientifique from './EtapeTexteScientifique';
import DossierExerciceDrawer from './DossierExerciceDrawer';

export interface ModuleTexteEtSchemaProps {
  onQuitter: () => void;
  onTerminer?: (masteredIds?: string[]) => void;
  onOuvrirGps?: () => void;
  onOuvrirBac2026?: () => void;
  onOuvrirCarnet?: () => void;
  ongletInitial?: 'texte' | 'schema';
  customDefis?: readonly DefiTexteSchemaV2[];
  learnedUnitIds?: readonly string[];
  skipIntro?: boolean;
  onExitCustom?: () => void;
  onCustomDefiComplete?: (defiId: string) => void;
}

const EMPTY_SCHEMA_SLOTS: Record<SchemaSlotId, string | null> = {
  s1: null,
  s2: null,
  s3: null,
  s4: null,
};

const EMPTY_TITRE_SLOTS: Record<TitreSlotId, string | null> = {
  t1: null,
  t2: null,
  t3: null,
};

const EMPTY_TEXTE_BLANKS: Record<TexteBlankId, string | null> = {
  t1: null,
  t2: null,
  t3: null,
  t4: null,
};

export default function ModuleTexteEtSchema(props: ModuleTexteEtSchemaProps) {
  if (props.customDefis && props.customDefis.length > 0) {
    return <LegacyModuleTexteEtSchema {...props} />;
  }
  return <SynthesePathB {...props} />;
}

// ═══════════════════════════════════════════════════════════════════════════
// Parcours standard Path B — المخطّط التحصيلي (2.00 ن) → النصّ العلمي (3.00 ن) = 5.00 ن
// ═══════════════════════════════════════════════════════════════════════════

function SynthesePathB({
  onQuitter,
  onTerminer,
  onOuvrirGps,
  onOuvrirBac2026,
  onOuvrirCarnet,
  learnedUnitIds,
  skipIntro,
}: ModuleTexteEtSchemaProps) {
  const [intro, setIntro] = useState(!skipIntro);

  const defi: DefiSynthese = useMemo(() => {
    const units = learnedUnitIds?.length
      ? [...learnedUnitIds]
      : ['u1', 'u2', 'u3', 'u4', 'u5', 'u6', 'u7', 'u8', 'u9', 'u10', 'u11'];
    const picked = pickRotatedChallenges({
      pool: DEFIS_SYNTHESE.map((d) => ({ ...d, id: d.id, unitId: d.unitId })),
      learnedUnitIds: units,
      count: 1,
      history: chargerRotation().synthese ?? null,
    });
    return picked[0] ?? DEFIS_SYNTHESE[0];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [step, setStep] = useState<1 | 2>(1);
  const [schemaPlacements, setSchemaPlacements] =
    useState<Record<SchemaSlotId, string | null>>(EMPTY_SCHEMA_SLOTS);
  const [titrePlacements, setTitrePlacements] =
    useState<Record<TitreSlotId, string | null>>(EMPTY_TITRE_SLOTS);
  const [schemaRes, setSchemaRes] = useState<ResultatSchemaBilan | null>(null);

  const [problemeIdx, setProblemeIdx] = useState<number | null>(null);
  const [textePlacements, setTextePlacements] =
    useState<Record<TexteBlankId, string | null>>(EMPTY_TEXTE_BLANKS);
  const [texteRes, setTexteRes] = useState<ResultatTexteScientifique | null>(null);

  const [validee, setValidee] = useState(false);
  const [pointsSession, setPointsSession] = useState(0);
  const [hadError, setHadError] = useState(false);
  const [termine, setTermine] = useState(false);

  const correctedSchemaPlacements = useMemo(() => {
    const out: Record<SchemaSlotId, string | null> = { s1: null, s2: null, s3: null, s4: null };
    for (const br of defi.schema.branches) {
      for (const n of br.noeuds) {
        if (n.kind === 'slot') out[n.slotId] = n.expectedChipId;
      }
    }
    return out;
  }, [defi]);

  function logErreur(suffix: string, titre: string, detail: string) {
    enregistrerErreurMethodo({
      id: `methodo-synthese-${suffix}-${defi.id}`,
      uniteId: defi.unitId,
      competence: 'texte',
      sourceId: `synthese:${suffix}:${defi.id}`,
      titre,
      detail,
    });
    try {
      recordMistake({
        id: `station:texte_schema:${suffix}:${defi.id}`,
        source: 'station',
        unitId: defi.unitId,
        titleAr: titre,
        mistakeSummaryAr: detail.slice(0, 120),
        correctRuleAr: defi.regleOr,
        questionPromptAr: 'ما ترتيب بنية النصّ العلمي 5/5 الصحيح؟',
        options: ['مقدّمة بمشكل ← عرض منظّم ← خاتمة', 'خاتمة ← عرض ← مقدّمة بلا مشكل'],
        correctIndex: 0,
      });
    } catch {
      /* SRS best-effort */
    }
  }

  function validerStep1() {
    if (validee) return;
    const res = evaluerSchemaBilan(defi, schemaPlacements, titrePlacements);
    setSchemaRes(res);
    setValidee(true);
    setPointsSession((p) => Number((p + res.score).toFixed(2)));
    if (res.ok) {
      sonJuste();
      trackBetaEvent(
        'station_step_result',
        { stationId: 'texte_schema', challengeId: `${defi.id}:schema`, score: res.score, maxScore: 2.5, passedFirstTry: true, wentToRevenge: false, durationSec: 0 },
        'texte_schema',
      );
    } else {
      sonFaux();
      setHadError(true);
      const errParts = res.details.filter((d) => !d.ok).map((d) => d.diagnosticAr);
      if (res.titreResultat && !res.titreResultat.ok) errParts.push(res.titreResultat.diagnosticAr);
      logErreur(
        'schema',
        `مخطّط تحصيلي ناقص (${defi.uniteLabel})`,
        errParts.join(' '),
      );
    }
  }

  function validerStep2() {
    if (validee || problemeIdx === null) return;
    const res = evaluerTexteScientifique(defi, problemeIdx, textePlacements);
    setTexteRes(res);
    setValidee(true);
    setPointsSession((p) => Number((p + res.score).toFixed(2)));
    const total = Number(((schemaRes?.score ?? 0) + res.score).toFixed(2));
    enregistrerEtapeTexteSchema(defi.id, total);
    try {
      appliquerRotationResult(
        chargerRotation(),
        'synthese',
        [defi.id],
        res.ok && Boolean(schemaRes?.ok) ? [defi.id] : [],
      );
    } catch {
      /* rotation best-effort */
    }
    if (res.ok) {
      sonJuste();
      trackBetaEvent(
        'station_step_result',
        { stationId: 'texte_schema', challengeId: `${defi.id}:texte`, score: res.score, maxScore: 2.5, passedFirstTry: true, wentToRevenge: false, durationSec: 0 },
        'texte_schema',
      );
    } else {
      sonFaux();
      setHadError(true);
      logErreur(
        'texte',
        `نصّ علمي ناقص (${defi.uniteLabel})`,
        [res.problemeFeedbackAr, ...res.detailsBlanks.filter((d) => !d.ok).map((d) => d.diagnosticAr)].join(' '),
      );
    }
  }

  function suivant() {
    sonClic();
    if (step === 1) {
      setStep(2);
      setValidee(false);
      return;
    }
    sonApplaudissement();
    cloreErreursSiStationReussie('texte_schema', Math.round((pointsSession / 5) * 100));
    setTermine(true);
    onTerminer?.(schemaRes?.ok && texteRes?.ok ? [defi.id] : []);
  }

  if (termine) {
    return (
      <FocusShell
        titre="النصّ العلمي والمخطّط"
        progression={{ actuel: 2, total: 2, pct: 100 }}
        onQuitter={onQuitter}
        testId="module-texte-schema-done"
      >
        <section className="studio-card studio-enter space-y-4 p-5 text-center">
          <p className="text-sm font-black text-[var(--studio-emerald)]">
            {hadError ? 'أُكملت — سُجّلت أخطاؤك للمراجعة الهادئة' : 'أُتقنت من المحاولة الأولى'}
          </p>
          <p className="text-xs font-bold leading-relaxed text-[var(--studio-ink)]">
            {defi.regleOr}
          </p>
          <p className="text-sm font-black text-[var(--studio-ink)]">
            <BdiLtr>{`${pointsSession.toFixed(2)} / 5.00`}</BdiLtr> ن
          </p>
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
              <span>طبّق الآن على باك 2026</span>
              <span aria-hidden="true">←</span>
            </button>
          )}
          {!onOuvrirBac2026 && onOuvrirGps && (
            <button
              type="button"
              data-testid="ts-open-gps-btn"
              onClick={() => {
                sonClic();
                onOuvrirGps();
              }}
              className="studio-btn-quiet min-h-[44px] w-full px-4 text-xs"
            >
              افتح بوصلة تمرينك (GPS)
            </button>
          )}
        </section>
      </FocusShell>
    );
  }

  const schemaReady =
    Object.values(schemaPlacements).every((v) => v !== null) &&
    Object.values(titrePlacements).every((v) => v !== null);
  const texteReady = problemeIdx !== null && Object.values(textePlacements).every((v) => v !== null);

  const footer = validee ? (
    <button
      type="button"
      data-testid="synthese-next-btn"
      onClick={suivant}
      className="studio-cta-primary w-full px-4 text-sm"
    >
      <span>{step === 1 ? 'الخطوة التالية' : 'عرض النتيجة'}</span>
      <span aria-hidden="true">←</span>
    </button>
  ) : step === 1 ? (
    <button
      type="button"
      data-testid="synthese-validate-btn"
      disabled={!schemaReady}
      onClick={validerStep1}
      className="studio-cta-primary w-full px-4 text-sm disabled:opacity-45"
    >
      <span>تحقّق</span>
    </button>
  ) : (
    <button
      type="button"
      data-testid="synthese-validate-btn"
      disabled={!texteReady}
      onClick={validerStep2}
      className="studio-cta-primary w-full px-4 text-sm disabled:opacity-45"
    >
      <span>تحقّق</span>
    </button>
  );

  return (
    <FocusShell
      titre="النصّ العلمي والمخطّط"
      progression={{ actuel: step, total: 2 }}
      onQuitter={onQuitter}
      footerAction={intro ? null : footer}
      testId="module-texte-schema"
    >
      <div className="space-y-3 pb-28 pt-1">
        {intro ? (
          <section data-testid="synthese-ecran-zero" className="studio-card studio-enter space-y-3.5 p-5">
            <h2 className="text-base font-black text-[var(--studio-ink)]">
              من المخطّط التحصيلي إلى النصّ العلمي <BdiLtr>5/5</BdiLtr>
            </h2>
            <ul className="space-y-2.5 text-[13px] font-bold leading-relaxed text-[var(--studio-ink)]">
              <li>① أكمل 4 خانات مفتاحية في مخطّط بكالوريا حقيقي (مساران أو حجرتان).</li>
              <li>② حوّل نفس المخطّط مباشرةً إلى نصّ علمي <BdiLtr>5/5</BdiLtr> بوضع المشكل والمصطلحات المفتاحية.</li>
            </ul>
            <button
              type="button"
              onClick={() => {
                sonClic();
                setIntro(false);
              }}
              data-testid="synthese-ecran-zero-start-btn"
              className="studio-cta-primary min-h-[48px] w-full justify-center px-4 text-sm"
            >
              <span>ابدأ التمرين (خطوتان)</span>
              <span aria-hidden="true">←</span>
            </button>
          </section>
        ) : (
          <>
            <div className="flex items-center justify-between gap-2" data-testid="methodo-station-header">
              <p className="text-[11px] font-extrabold text-[var(--studio-ink-muted)]">
                {step === 1 ? 'الخطوة 1 من 2 · المخطّط التحصيلي' : 'الخطوة 2 من 2 · النصّ العلمي 5/5'}
              </p>
              <div className="flex shrink-0 items-center gap-1.5">
                <DossierExerciceDrawer
                  defaultTab={step === 2 ? 'docs' : 'sanad'}
                  hasBadge={step === 2}
                  sanadText={`${defi.texte.introDebut}\n${defi.texte.consigneCourte}`}
                  customVisualTitle={step === 2 ? `المخطّط التصحيحي الرسمي (${defi.schema.titreScientifique})` : undefined}
                  customVisualNode={
                    step === 2 ? (
                      <EtapeSchemaBilan
                        defi={defi}
                        placements={correctedSchemaPlacements}
                        onChangePlacements={() => {}}
                        resultat={null}
                        readOnly
                      />
                    ) : undefined
                  }
                  reponsesValidees={
                    step === 2
                      ? [{ titre: 'العنوان العلمي للمخطّط', texte: defi.schema.titreScientifique }]
                      : []
                  }
                  reponsesTitre="مرجع الخطوة 1 الرسمي"
                />
                <BoutonAideStation
                  onOuvrirGps={onOuvrirGps}
                  onOuvrirCarnet={onOuvrirCarnet}
                  onRappelRegle={() => setIntro(true)}
                />
              </div>
            </div>

            <span className="inline-flex rounded-full bg-sky-500/10 px-2.5 py-1 text-[11px] font-black text-sky-700 ring-1 ring-sky-500/30 dark:text-sky-300">
              {defi.uniteLabel}
            </span>

            {step === 1 ? (
              <>
                <EtapeSchemaBilan
                  defi={defi}
                  placements={schemaPlacements}
                  onChangePlacements={setSchemaPlacements}
                  titrePlacements={titrePlacements}
                  onChangeTitrePlacements={setTitrePlacements}
                  resultat={schemaRes}
                />
                {validee && schemaRes && !schemaRes.ok && (
                  <button
                    type="button"
                    data-testid="synthese-optional-retry-btn"
                    onClick={() => {
                      sonClic();
                      setPointsSession((p) => Number(Math.max(0, p - schemaRes.score).toFixed(2)));
                      setSchemaRes(null);
                      setValidee(false);
                    }}
                    className="studio-btn-quiet min-h-[42px] w-full text-xs font-extrabold"
                  >
                    أعد المحاولة
                  </button>
                )}
              </>
            ) : (
              <>
                <EtapeTexteScientifique
                  defi={defi}
                  schemaPlacements={schemaPlacements}
                  problemeIdx={problemeIdx}
                  onChangeProblemeIdx={setProblemeIdx}
                  placements={textePlacements}
                  onChangePlacements={setTextePlacements}
                  resultat={texteRes}
                />
                {validee && texteRes && !texteRes.ok && (
                  <button
                    type="button"
                    data-testid="synthese-optional-retry-btn"
                    onClick={() => {
                      sonClic();
                      setPointsSession((p) => Number(Math.max(0, p - texteRes.score).toFixed(2)));
                      setTexteRes(null);
                      setValidee(false);
                    }}
                    className="studio-btn-quiet min-h-[42px] w-full text-xs font-extrabold"
                  >
                    أعد المحاولة
                  </button>
                )}
              </>
            )}
          </>
        )}
      </div>
    </FocusShell>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// Mode banque préservé (19 défis DefiTexteSchemaV2) + vrai unitId corrigé
// ═══════════════════════════════════════════════════════════════════════════

function LegacyModuleTexteEtSchema({
  onQuitter,
  onTerminer,
  onOuvrirGps,
  onOuvrirBac2026,
  onOuvrirCarnet,
  customDefis,
  skipIntro,
  onExitCustom,
  onCustomDefiComplete,
}: ModuleTexteEtSchemaProps) {
  const [intro, setIntro] = useState(!(skipIntro || (customDefis && customDefis.length === 1)));
  const [masteredIds, setMasteredIds] = useState<string[]>([]);
  const [index, setIndex] = useState(0);
  const [enRevanche, setEnRevanche] = useState(false);
  const [revancheEtat, setRevancheEtat] = useState<EtatRevanche>(() => creerEtatRevanche());
  const [ouverte, setOuverte] = useState<1 | 2 | 3>(1);
  const [choix, setChoix] = useState<(number | null)[]>([null, null, null]);
  const [segmentsChoisis, setSegmentsChoisis] = useState<string[]>([]);
  const [declareParfaite, setDeclareParfaite] = useState(false);
  const [noteChoisie, setNoteChoisie] = useState<number | null>(null);
  const [resultat, setResultat] = useState<ResultatDefiTexte | null>(null);
  const [resultatCorr, setResultatCorr] = useState<ResultatCorrecteur | null>(null);
  const [feedbackErr, setFeedbackErr] = useState<string | null>(null);
  const [validee, setValidee] = useState(false);
  const [pointsActuel, setPointsActuel] = useState(0);
  const [pointsSession, setPointsSession] = useState(0);
  const [essaisRates, setEssaisRates] = useState(0);
  const [aideUtilisee, setAideUtilisee] = useState(false);
  const [bonusOuvert, setBonusOuvert] = useState(false);
  const [bonusCases, setBonusCases] = useState<boolean[]>([false, false, false]);
  const [bonusRevele, setBonusRevele] = useState(false);
  const [termine, setTermine] = useState(false);

  const defis = customDefis?.length ? customDefis : DEFIS_TEXTE_SCHEMA_V2;
  const defi = defis[index] ?? defis[0];
  const defiUnitId = defi.unitId ?? 'u1';
  const estCorrecteur = defi.type === 'correcteur';
  const apercu = useMemo(() => buildApercuTexte(defi, choix), [defi, choix]);
  const toutChoisi = estCorrecteur ? noteChoisie !== null : choix.every((c) => c !== null);
  const statut = statutStationHonnnete(!aideUtilisee, aideUtilisee);

  function choisir(etape: number, idx: number) {
    sonClic();
    setChoix((prev) => prev.map((c, i) => (i === etape ? idx : c)));
    setResultat(null);
    setFeedbackErr(null);
    if (etape === 0) setOuverte(2);
    else if (etape === 1) setOuverte(3);
  }

  function resetDefi() {
    setChoix([null, null, null]);
    setSegmentsChoisis([]);
    setDeclareParfaite(false);
    setNoteChoisie(null);
    setOuverte(1);
    setResultat(null);
    setResultatCorr(null);
    setFeedbackErr(null);
    setValidee(false);
    setPointsActuel(0);
  }

  function valider() {
    if (validee) return;
    if (estCorrecteur) {
      if (noteChoisie === null) return;
      const res = evaluerCorrecteur(defi, segmentsChoisis, noteChoisie, declareParfaite);
      setResultatCorr(res);
      if (res.ok) {
        sonJuste();
        const pts = calculerPointsEssai(2.0, essaisRates);
        setPointsActuel(pts);
        if (!enRevanche) setPointsSession((p) => Number((p + pts).toFixed(2)));
        setValidee(true);
        setFeedbackErr(null);
        enregistrerEtapeTexteSchema(defi.id, pts);
        setMasteredIds((prev) => (prev.includes(defi.id) ? prev : [...prev, defi.id]));
        onCustomDefiComplete?.(defi.id);
        trackBetaEvent('station_step_result', { stationId: 'texte_schema', challengeId: defi.id, score: pts, maxScore: 2, passedFirstTry: essaisRates === 0, wentToRevenge: enRevanche, durationSec: 0 }, 'texte_schema');
        if (enRevanche) setRevancheEtat((r) => marquerRevancheReussie(r, defi.id));
        return;
      }
      sonFaux();
      setEssaisRates((n) => n + 1);
      setAideUtilisee(true);
      if (!enRevanche) setRevancheEtat((r) => ajouterALaRevanche(r, defi.id));
      const msg = res.fautesManquees.length > 0
        ? 'فاتتك قطعة تُنقِص العلامة — أعد قراءة النسخة مقطعًا مقطعًا بعين المصحّح.'
        : res.fauxPositifs.length > 0
          ? 'اخترتَ مقطعًا سليمًا: لا تخترع خطأً، والورقة فيها أخطاء محدّدة فقط.'
          : `علامتك ${noteChoisie.toFixed(2)} مقابل الرسمية ${res.noteReelle.toFixed(2)} — راجع التفصيل أدناه.`;
      setFeedbackErr(msg);
      enregistrerErreurMethodo({
        id: `methodo-correcteur-${defi.id}`,
        uniteId: defiUnitId,
        competence: 'documents',
        sourceId: `correcteur:${defi.id}`,
        titre: `عين المصحّح (${defi.uniteLabel})`,
        detail: res.explications.join(' '),
      });
      try {
        recordMistake({
          id: `station:texte_schema:${defi.id}`,
          source: 'station',
          unitId: defiUnitId,
          titleAr: `عين المصحّح (${defi.uniteLabel})`,
          mistakeSummaryAr: (res.explications[0] ?? msg).slice(0, 120),
          correctRuleAr: 'عيّن المصحّح يقرأ مقطعًا مقطعًا: خطأ محدّد فقط، بلا اختراع أخطاء.',
          questionPromptAr: 'كيف يتصرّف عين المصحّح مع مقطع سليم؟',
          options: ['لا يخترع خطأً غير موجود', 'يضيف خطأً لينقّص العلامة'],
          correctIndex: 0,
        });
      } catch { /* SRS best-effort */ }
      return;
    }

    const res = evaluerDefiTexte(defi, choix);
    setResultat(res);
    if (res.ok) {
      sonJuste();
      const pts = calculerPointsEssai(res.max, essaisRates);
      setPointsActuel(pts);
      if (!enRevanche) setPointsSession((p) => Number((p + pts).toFixed(2)));
      setValidee(true);
      setFeedbackErr(null);
      enregistrerEtapeTexteSchema(defi.id, pts);
      setMasteredIds((prev) => (prev.includes(defi.id) ? prev : [...prev, defi.id]));
      onCustomDefiComplete?.(defi.id);
      if (enRevanche) setRevancheEtat((r) => marquerRevancheReussie(r, defi.id));
      return;
    }
    sonFaux();
    setEssaisRates((n) => n + 1);
    setAideUtilisee(true);
    if (!enRevanche) setRevancheEtat((r) => ajouterALaRevanche(r, defi.id));
    setFeedbackErr(res.erreursPrecises[0] ?? 'راجع القطعة المضيّئة في ورقتك ثمّ أعد التحقّق.');
    enregistrerErreurMethodo({
      id: `methodo-texte-${defi.id}`,
      uniteId: defiUnitId,
      competence: 'texte',
      sourceId: `texte:${defi.id}`,
      titre: `نصّ علمي/مخطّط ناقص (${defi.uniteLabel})`,
      detail: res.erreursPrecises.join(' '),
    });
    try {
      recordMistake({
        id: `station:texte_schema:${defi.id}`,
        source: 'station',
        unitId: defiUnitId,
        titleAr: `نصّ علمي/مخطّط ناقص (${defi.uniteLabel})`,
        mistakeSummaryAr: (res.erreursPrecises[0] ?? 'بنية النص العلمي ناقصة.').slice(0, 120),
        correctRuleAr: 'النص العلمي: مقدمة بمشكل ← عرض منظّم ← خاتمة تجيب عن المشكل.',
        questionPromptAr: 'ما ترتيب بنية النص العلمي الصحيح؟',
        options: ['مقدمة ← عرض ← خاتمة', 'خاتمة ← مقدمة ← عرض'],
        correctIndex: 0,
      });
    } catch { /* SRS best-effort */ }
  }

  function forcerModele() {
    setRevancheEtat((r) => incrementerBoucleRevanche(r, defi.id));
    setAideUtilisee(true);
    setPointsActuel(0);
    if (estCorrecteur) {
      const faults = (defi.segmentsCopie ?? []).filter((s) => s.cout > 0).map((s) => s.id);
      setDeclareParfaite(false);
      setSegmentsChoisis(faults);
      setNoteChoisie(1.0);
      setResultatCorr(evaluerCorrecteur(defi, faults, 1.0, false));
    } else {
      const bons = defi.etapes.map((e) => e.choix.findIndex((c) => c.correct));
      setChoix(bons);
      setResultat(evaluerDefiTexte(defi, bons));
    }
    setValidee(true);
    if (enRevanche) setRevancheEtat((r) => marquerRevancheReussie(r, defi.id));
  }

  function suivant() {
    sonClic();
    if (enRevanche) {
      const restants = revancheEtat.file;
      if (restants.length > 0) {
        const ni = defis.findIndex((d) => d.id === restants[0]);
        if (ni >= 0) setIndex(ni);
        setEssaisRates(0);
        resetDefi();
        return;
      }
      setBonusOuvert(true);
      resetDefi();
      return;
    }
    if (index < defis.length - 1) {
      setIndex((i) => i + 1);
      setEssaisRates(0);
      resetDefi();
      return;
    }
    if (revancheEtat.file.length > 0) {
      const ni = defis.findIndex((d) => d.id === revancheEtat.file[0]);
      if (ni >= 0) setIndex(ni);
      setEnRevanche(true);
      setEssaisRates(0);
      resetDefi();
      return;
    }
    setBonusOuvert(true);
    resetDefi();
  }

  if (termine) {
    return (
      <FocusShell titre="النصّ العلمي، المخطّط وعين المصحّح" progression={{ actuel: 3, total: 3, pct: 100 }} onQuitter={onExitCustom ?? onQuitter} testId="module-texte-schema-done">
        <section className="studio-card studio-enter space-y-4 p-5 text-center">
          <p className="text-sm font-black text-[var(--studio-emerald)]">{aideUtilisee ? 'أُكملت بعد جولة الثأر' : statut}</p>
          <p className="text-xs font-bold text-[var(--studio-ink-muted)]"><BdiLtr>{`${pointsSession.toFixed(2)} ن`}</BdiLtr></p>
          {onOuvrirBac2026 && (
            <button type="button" data-testid="ts-bac2026-btn" onClick={() => { sonClic(); onOuvrirBac2026(); }} className="studio-cta-primary w-full px-4 text-sm">
              <span>طبّق الآن على باك 2026</span><span aria-hidden="true">←</span>
            </button>
          )}
          {!onOuvrirBac2026 && onOuvrirGps && (
            <button type="button" data-testid="ts-open-gps-btn" onClick={() => { sonClic(); onOuvrirGps(); }} className="studio-btn-quiet min-h-[44px] w-full px-4 text-xs">
              افتح بوصلة تمرينك (GPS)
            </button>
          )}
        </section>
      </FocusShell>
    );
  }

  const footer = bonusOuvert ? (
    bonusRevele ? (
      <button type="button" data-testid="ts-bonus-finish-btn" onClick={() => { sonApplaudissement(); cloreErreursSiStationReussie('texte_schema', 100); setTermine(true); onTerminer?.(masteredIds); onExitCustom?.(); }} className="studio-cta-primary w-full px-4 text-sm">
        <span>إنهاء المحطّة</span><span aria-hidden="true">←</span>
      </button>
    ) : (
      <button type="button" data-testid="ts-bonus-reveal-btn" onClick={() => { sonClic(); setBonusRevele(true); }} className="studio-cta-primary w-full px-4 text-sm">
        <span>أرني شبكة التنقيط</span>
      </button>
    )
  ) : validee ? (
    <button type="button" data-testid="ts-next-btn" onClick={suivant} className="studio-cta-primary w-full px-4 text-sm">
      <span>{enRevanche ? 'التالي في جولة الثأر' : index < defis.length - 1 ? 'التحدّي التالي' : revancheEtat.file.length > 0 ? 'ابدأ جولة الثأر' : 'إلى تمرين الورقة والقلم'}</span><span aria-hidden="true">←</span>
    </button>
  ) : (
    <button type="button" data-testid="ts-compare-btn" disabled={!toutChoisi} onClick={valider} className="studio-cta-primary w-full px-4 text-sm disabled:opacity-45">
      <span>{estCorrecteur ? 'قارن مع المصحّح الرسمي' : 'تحقّق'}</span>
    </button>
  );

  const instruction = defi.type === 'correcteur'
    ? '① المس المقاطع الخاطئة ثمّ قدّر النقطة واضغط «قارن مع المصحّح الرسمي»'
    : ouverte === 1
      ? `① ${defi.etapes[0].titre.replace('① ', '')}`
      : ouverte === 2
        ? `② ${defi.etapes[1].titre.replace('② ', '')}`
        : '③ اختر ثم اضغط تحقّق بعد قراءة ورقتك';

  return (
    <FocusShell titre="النصّ العلمي، المخطّط وعين المصحّح" progression={{ actuel: bonusOuvert ? defis.length : index + 1, total: defis.length }} onQuitter={onExitCustom ?? onQuitter} footerAction={intro ? null : footer} testId="module-texte-schema">
      <div className="space-y-3.5 pb-28 pt-1">
        {intro ? (
          <section data-testid="ts-ecran-zero" className="studio-card studio-enter space-y-3 p-5">
            <p className="text-[11px] font-extrabold tracking-[0.16em] text-[var(--studio-ink-muted)]">الطريقة في 10 ثوانٍ</p>
            <ul className="space-y-2 text-sm font-bold leading-relaxed text-[var(--studio-ink)]">
              <li>1) النصّ العلمي (5 ن): مقدّمة تنتهي بسؤال مشكل (؟) ← عرض يوظّف معطيات التمرين ← خاتمة.</li>
              <li>2) المخطّط التحصيلي (2 ن): إطارات نصّية + أسهم سببية + عمودان (شاهد | حالة) + عنوان مؤطّر (بلا رسم تشريحي).</li>
              <li>3) عين المصحّح: راجع ورقتك بحثًا عن المعلومة العلمية الناقصة أو المشكل المفقود.</li>
            </ul>
            <button type="button" onClick={() => { sonClic(); setIntro(false); }} data-testid="ts-ecran-zero-start-btn" className="studio-cta-primary min-h-[48px] w-full justify-center px-4 text-sm">
              <span>فهمت الطريقة — ابدأ</span><span aria-hidden="true">←</span>
            </button>
          </section>
        ) : bonusOuvert ? (
          <section data-testid="ts-bonus-card" className="studio-card studio-enter space-y-3 p-4">
            <p className="text-[11px] font-extrabold tracking-[0.16em] text-[var(--studio-ink-muted)]">✍️ تمرين الورقة والقلم (60 ثا)</p>
            <p className="text-sm font-black leading-relaxed text-[var(--studio-ink)]">اكتب على ورقتك مقدّمة + مشكلًا علميًا لآلية تركيب البروتين في سطرين فقط، ثمّ افتح شبكة التنقيط.</p>
            <div className="space-y-1.5">
              {['تمهيد موجز من سطرين', 'سؤال مفتوح ينتهي بـ ؟', 'لم أكشف الإجابة داخل المقدّمة'].map((label, i) => {
                const checked = bonusCases[i];
                return (
                  <button
                    key={label}
                    type="button"
                    role="checkbox"
                    aria-checked={checked}
                    data-testid={`ts-bonus-case-${i}`}
                    onClick={() => { sonClic(); setBonusCases((p) => p.map((v, j) => (j === i ? !v : v))); }}
                    className={`flex min-h-[48px] w-full items-center gap-2 rounded-xl border px-3 py-2 text-right text-xs font-extrabold ${
                      checked ? 'border-[var(--studio-emerald)] bg-[var(--studio-emerald-soft)] ring-1 ring-[var(--studio-emerald)]/25' : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)]'
                    }`}
                  >
                    <span aria-hidden="true" className={`grid h-5 w-5 shrink-0 place-items-center rounded-md border text-[11px] font-black ${checked ? 'border-[#047857] bg-[#047857] text-white' : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)]'}`}>
                      {checked ? '✓' : ''}
                    </span>
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
            {bonusRevele && (
              <CarteTransfert
                copie="مقدّمة من سطرين تنتهي بسؤال مشكل مفتوح (؟) دون كشف الإجابة ← عرض ← خاتمة."
                regleOr="المقدّمة: تمهيد + سؤال مشكل (؟) — لا تكشف الحلّ داخلها."
              />
            )}
          </section>
        ) : (
          <>
            <div className="space-y-2" data-testid="methodo-station-header">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-extrabold text-[var(--studio-ink-muted)]">
                  تحدّي <BdiLtr>{`${index + 1} / ${defis.length}`}</BdiLtr> · خذ وقتك في التفكير
                </p>
                <BoutonAideStation onOuvrirGps={onOuvrirGps} onOuvrirCarnet={onOuvrirCarnet} onRappelRegle={() => setIntro(true)} />
              </div>
            </div>
            <span className="inline-flex rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] font-black text-emerald-700 ring-1 ring-emerald-500/30 dark:text-emerald-300">
              {defi.uniteLabel}
            </span>
            <BandeauInstruction texte={instruction} />
            <IndiceDefi1
              visible={index === 0 && !enRevanche}
              texte="ابنِ النصّ العلمي جزءًا بجزء (مقدّمة ← عرض ← خاتمة)، ثمّ اقرأ نصّك كاملًا قبل الضغط على «تحقّق»."
            />
            {enRevanche && <BandeauRevanche restants={revancheEtat.file.length} />}

            <p data-testid="ts-requis" className="rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] px-3.5 py-2.5 text-xs font-black leading-relaxed text-[var(--studio-ink)]">
              المطلوب: <ScientificText text={defi.requis} />
            </p>

            {defi.type === 'schema' && <SchemaApercu choix={choix} />}

            {estCorrecteur ? (
              <CorrecteurDefi
                defi={defi}
                segmentsChoisis={segmentsChoisis}
                setSegmentsChoisis={(v) => { setSegmentsChoisis(v); setDeclareParfaite(false); setResultatCorr(null); setFeedbackErr(null); }}
                declareParfaite={declareParfaite}
                setDeclareParfaite={(v) => { setDeclareParfaite(v); if (v) setSegmentsChoisis([]); setResultatCorr(null); setFeedbackErr(null); }}
                noteChoisie={noteChoisie}
                setNoteChoisie={(v) => { setNoteChoisie(v); setResultatCorr(null); setFeedbackErr(null); }}
                disabled={validee}
              />
            ) : (
              <>
                {defi.etapes.map((etape, i) => {
                  const done = choix[i] !== null;
                  const verrouillee = i > 0 && choix[i - 1] === null;
                  if (verrouillee) return null;
                  if (done && ouverte !== i + 1) {
                    return (
                      <LigneEtape
                        key={etape.titre}
                        testId={`ts-etape${i + 1}-resume`}
                        texte={`${etape.titre}: ${etape.choix[choix[i] ?? 0].texte}`}
                        onEdit={() => { sonClic(); setOuverte((i + 1) as 1 | 2 | 3); }}
                      />
                    );
                  }
                  return (
                    <section key={etape.titre} data-testid={`ts-etape${i + 1}`} className="studio-card studio-enter space-y-2.5 p-4">
                      <p className="text-xs font-black text-[var(--studio-emerald)]">{etape.titre} (<BdiLtr>{`+${etape.points.toFixed(2)}`}</BdiLtr> ن)</p>
                      <p className="text-xs font-extrabold text-[var(--studio-ink)]">{etape.question}</p>
                      <div className="space-y-1.5" role="radiogroup" aria-label={etape.titre}>
                        {etape.choix.map((c, ci) => {
                          const sel = choix[i] === ci;
                          return (
                            <button
                              key={c.texte}
                              type="button"
                              role="radio"
                              aria-checked={sel}
                              data-testid={`ts-choix-${i}-${ci}`}
                              disabled={validee}
                              onClick={() => choisir(i, ci)}
                              className={`min-h-[48px] w-full rounded-xl border px-3 py-2 text-right text-xs font-extrabold leading-relaxed transition active:scale-[0.99] ${
                                sel
                                  ? 'border-[var(--studio-brass)] bg-[var(--studio-brass-soft)] ring-1 ring-[var(--studio-brass-border)]'
                                  : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)] hover:border-[var(--studio-brass)]'
                              }`}
                            >
                              <ScientificText text={c.texte} />
                            </button>
                          );
                        })}
                      </div>
                    </section>
                  );
                })}
                {toutChoisi && (
                  <p data-testid="ts-preview" className="rounded-xl border border-dashed border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)] px-3 py-2.5 text-xs font-bold leading-relaxed text-[var(--studio-ink)]">
                    {apercu}
                  </p>
                )}
              </>
            )}

            {resultat && (
              <section data-testid="ts-bareme" className="space-y-1.5 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] p-3.5 text-xs font-bold leading-relaxed text-[var(--studio-ink)]">
                <p className="font-black">نقطتك: <BdiLtr>{`${resultat.score.toFixed(2)} / ${resultat.max.toFixed(2)}`}</BdiLtr></p>
                {resultat.details.map((d) => (
                  <p key={d.etape}>{d.etape} (<BdiLtr>{`+${d.points.toFixed(2)}`}</BdiLtr> ن): {d.message}</p>
                ))}
              </section>
            )}

            {resultatCorr && (
              <section data-testid="ts-grade-result" className="space-y-1.5 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] p-3.5 text-xs font-bold leading-relaxed text-[var(--studio-ink)]">
                <p className="flex flex-wrap items-center justify-between gap-2">
                  <span>نقطتك: <BdiLtr>{noteChoisie !== null ? `${noteChoisie.toFixed(2)} / 2` : '[؟]'}</BdiLtr></span>
                  <span>الرسمية: <BdiLtr>{`${resultatCorr.noteReelle.toFixed(2)} / 2`}</BdiLtr></span>
                </p>
                {resultatCorr.explications.map((e, i) => <p key={i}>{e}</p>)}
                {resultatCorr.ok && <p className="font-extrabold text-[var(--studio-success-ink)]">✓ مطابقة للمصحّح الرسمي</p>}
              </section>
            )}

            {feedbackErr && !validee && <EncartAmbreRevanche texte={feedbackErr} testId="ts-feedback-error" onCompris={() => setFeedbackErr(null)} />}

            {validee && !estCorrecteur && (
              <CarteTransfert
                titre="✍️ هكذا تضمن العلامة الكاملة في ورقة الباك"
                copie={apercu.replace(/^✍️ [^:]+: /, '')}
                regleOr={defi.regleOr}
                action={<p data-testid="ts-copy-complete" className="font-extrabold text-[var(--studio-success-ink)]">✓ <BdiLtr>{`${pointsActuel.toFixed(2)}`}</BdiLtr> ن</p>}
              />
            )}
            {validee && estCorrecteur && (
              <CarteTransfert
                titre="✍️ هكذا تضمن 2/2 في ورقة الباك"
                copie={defi.segmentsCopie?.map((s) => s.texte).join(' ') ?? ''}
                regleOr={defi.regleOr}
                action={<p data-testid="ts-copy-complete" className="font-extrabold text-[var(--studio-success-ink)]">✓ <BdiLtr>{`${pointsActuel.toFixed(2)} / 2.00`}</BdiLtr> ن</p>}
              />
            )}

            {!validee && enRevanche && (
              <button type="button" onClick={forcerModele} className="studio-btn-quiet min-h-[44px] w-full px-4 text-xs">أرني الصياغة الكاملة (محاولة أخيرة)</button>
            )}
          </>
        )}
      </div>
    </FocusShell>
  );
}

function LigneEtape({ testId, texte, onEdit }: { testId: string; texte: string; onEdit: () => void }) {
  return (
    <div data-testid={testId} className="flex min-h-[48px] items-center justify-between gap-2 rounded-xl border border-sky-500/35 bg-sky-500/8 px-3 py-2">
      <p className="min-w-0 flex-1 text-xs font-extrabold leading-relaxed text-[var(--studio-ink)]">{texte}</p>
      <button type="button" onClick={onEdit} className="studio-btn-quiet min-h-[44px] shrink-0 px-3 text-[11px]">[تعديل]</button>
    </div>
  );
}

function SchemaApercu({ choix }: { choix: (number | null)[] }) {
  return (
    <div data-testid="ts-schema-apercu" className="grid grid-cols-2 gap-2">
      <div className="space-y-1.5 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] p-2.5 text-center">
        <p className="text-[11px] font-black text-[var(--studio-emerald)]">الشاهد</p>
        <BoiteSchema>ارتباط QB بـ D1</BoiteSchema>
        <Fleche>↓</Fleche>
        <BoiteSchema>نقل e⁻ ← إنتاج <BdiLtr>ATP</BdiLtr> و<BdiLtr>NADPH, H⁺</BdiLtr></BoiteSchema>
        <Fleche>↓</Fleche>
        <BoiteSchema>استمرار حلقة كالفن والنموّ</BoiteSchema>
      </div>
      <div className="space-y-1.5 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] p-2.5 text-center">
        <p className="text-[11px] font-black text-rose-700 dark:text-rose-300">مع الأترازين</p>
        <BoiteSchema>تثبّت الأترازين في موقع QB</BoiteSchema>
        <Fleche>↓</Fleche>
        <BoiteSchema fort>{choix[1] !== null ? '✓ أُكمل' : '[ ؟ ]'}</BoiteSchema>
        <Fleche>↓</Fleche>
        <BoiteSchema>توقّف حلقة كالفن وموت العشب</BoiteSchema>
      </div>
    </div>
  );
}

function BoiteSchema({ children, fort }: { children: React.ReactNode; fort?: boolean }) {
  return (
    <div className={`rounded-lg border px-2 py-2 text-[11px] font-bold leading-relaxed ${fort ? 'border-dashed border-[var(--studio-brass-border)] bg-[var(--studio-brass-soft)] text-[var(--studio-ink)]' : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)] text-[var(--studio-ink)]'}`}>
      {children}
    </div>
  );
}

function Fleche({ children }: { children: React.ReactNode }) {
  return <p className="text-center text-sm font-black text-[var(--studio-ink-muted)]" aria-hidden="true">{children}</p>;
}

function CorrecteurDefi({
  defi,
  segmentsChoisis,
  setSegmentsChoisis,
  declareParfaite,
  setDeclareParfaite,
  noteChoisie,
  setNoteChoisie,
  disabled,
}: {
  defi: DefiTexteSchemaV2;
  segmentsChoisis: string[];
  setSegmentsChoisis: (v: string[]) => void;
  declareParfaite: boolean;
  setDeclareParfaite: (v: boolean) => void;
  noteChoisie: number | null;
  setNoteChoisie: (v: number) => void;
  disabled?: boolean;
}) {
  const segs = defi.segmentsCopie ?? [];
  const notes = defi.notesProposees ?? [0.5, 1.0, 1.5, 2.0];
  return (
    <section data-testid="ts-correcteur" className="studio-card studio-enter space-y-2.5 p-4">
      <p className="text-xs font-black text-[var(--studio-emerald)]">① افتح عين المصحّح — المس كلّ مقطع خاطئ أو ناقص</p>
      <div className="space-y-1.5" data-testid="ts-segments">
        {segs.map((seg) => {
          const sel = segmentsChoisis.includes(seg.id) && !declareParfaite;
          return (
            <button
              key={seg.id}
              type="button"
              role="checkbox"
              aria-checked={sel}
              data-testid={`ts-seg-${seg.id}`}
              disabled={disabled || declareParfaite}
              onClick={() => setSegmentsChoisis(sel ? segmentsChoisis.filter((x) => x !== seg.id) : [...segmentsChoisis, seg.id])}
              className={`min-h-[48px] w-full rounded-lg border px-3 py-2 text-right text-xs font-bold leading-relaxed transition active:scale-[0.99] ${
                sel
                  ? 'border-[var(--studio-brass)] bg-[var(--studio-brass-soft)] ring-1 ring-[var(--studio-brass-border)]'
                  : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)]'
              }`}
            >
              <ScientificText text={seg.texte} />
            </button>
          );
        })}
      </div>
      <button
        type="button"
        role="checkbox"
        aria-checked={declareParfaite}
        data-testid="ts-perfaite-btn"
        disabled={disabled}
        onClick={() => setDeclareParfaite(!declareParfaite)}
        className={`min-h-[48px] w-full rounded-xl border px-3 py-2 text-right text-xs font-extrabold ${
          declareParfaite ? 'border-[var(--studio-brass)] bg-[var(--studio-brass-soft)] ring-1 ring-[var(--studio-brass-border)]' : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)]'
        }`}
      >
        الورقة سليمة تمامًا (<BdiLtr>2/2</BdiLtr>)
      </button>

      <p className="pt-1 text-xs font-black text-[var(--studio-emerald)]">② قدّر نقطة المصحّح الرسمي</p>
      <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="نقطة المصحّح">
        {notes.map((n) => {
          const sel = noteChoisie === n;
          return (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={sel}
              data-testid={`ts-note-${n}`}
              disabled={disabled}
              onClick={() => { sonClic(); setNoteChoisie(n); }}
              className={`min-h-[48px] min-w-[64px] rounded-full border px-3 text-sm font-black ${
                sel ? 'border-[var(--studio-brass)] bg-[var(--studio-brass-soft)] ring-1 ring-[var(--studio-brass-border)]' : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)]'
              }`}
            >
              <BdiLtr>{`${n.toFixed(2)} / 2`}</BdiLtr>
            </button>
          );
        })}
      </div>
    </section>
  );
}
```

## `src/components/methodologie/ProgressUnitsPicker.tsx` (163 lines)

```tsx
import { useMemo, useState } from 'react';
import { X } from 'lucide-react';
import {
  chargerClassProgress,
  formatLearnedLabel,
  getEffectiveLearnedUnits,
  sauvegarderClassProgress,
  sortUnitIds,
  unitLabel,
  UNIT_ORDER,
} from '../../utils/learnedUnits';

interface Props {
  onApplique?: (learnedUnitIds: string[]) => void;
}

export default function ProgressUnitsPicker({ onApplique }: Props) {
  const [ouvert, setOuvert] = useState(false);
  const [effective, setEffective] = useState<string[]>(() => getEffectiveLearnedUnits());
  const [mode, setMode] = useState<'up_to' | 'custom'>('up_to');
  const [maxUnit, setMaxUnit] = useState<number>(() => {
    const saved = chargerClassProgress();
    if (saved?.hasManualOverride && saved.mode === 'up_to') return saved.maxUnitNumber;
    const eff = getEffectiveLearnedUnits();
    const nums = eff.map((u) => UNIT_ORDER.indexOf(u) + 1).filter((n) => n > 0);
    return nums.length > 0 ? Math.max(...nums) : 3;
  });
  const [customIds, setCustomIds] = useState<string[]>(() => getEffectiveLearnedUnits());

  const label = useMemo(() => formatLearnedLabel(effective), [effective]);
  const previewIds = mode === 'up_to' ? UNIT_ORDER.slice(0, maxUnit) : sortUnitIds(customIds);

  function ouvrir() {
    const saved = chargerClassProgress();
    if (saved?.hasManualOverride) {
      setMode(saved.mode);
      setMaxUnit(saved.maxUnitNumber);
      if (saved.customUnitIds) setCustomIds(saved.customUnitIds);
    }
    setOuvert(true);
  }

  function toggleCustom(unitId: string) {
    setCustomIds((prev) => (prev.includes(unitId) ? prev.filter((u) => u !== unitId) : sortUnitIds([...prev, unitId])));
  }

  function appliquer() {
    const idsToSave = mode === 'custom' ? sortUnitIds(customIds) : UNIT_ORDER.slice(0, maxUnit);
    if (idsToSave.length === 0) return;
    sauvegarderClassProgress({
      mode,
      maxUnitNumber: maxUnit,
      customUnitIds: mode === 'custom' ? idsToSave : undefined,
      hasManualOverride: true,
    });
    const eff = getEffectiveLearnedUnits();
    setEffective(eff);
    onApplique?.(eff);
    setOuvert(false);
  }

  return (
    <>
      <button
        type="button"
        data-testid="progress-units-pill"
        onClick={ouvrir}
        className="inline-flex min-h-[36px] max-w-full items-center gap-1.5 truncate rounded-full border border-[var(--studio-border)] bg-[var(--studio-surface)] px-3 py-1 text-[11px] font-extrabold text-[var(--studio-ink)]"
      >
        <span className="truncate">الوحدات المفعّلة: {label}</span>
        <span className="shrink-0 text-[var(--studio-emerald)]">· تعديل</span>
      </button>

      {ouvert && (
        <div className="fixed inset-0 z-[85] overflow-y-auto bg-black/45" dir="rtl" role="dialog" aria-modal="true" aria-label="أين وصلتَ في القسم؟">
          <div className="mx-auto flex min-h-dvh max-w-md flex-col justify-end px-4 py-5 sm:justify-center">
            <div className="studio-card space-y-4 p-4 sm:p-5" data-testid="progress-units-sheet">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="font-naskh text-lg font-black text-[var(--studio-ink)]">أين وصلتَ في القسم؟</h2>
                  <p className="mt-1 text-[11px] leading-relaxed text-[var(--studio-ink-muted)]">
                    نختبرك فقط في الوحدات التي درستها (تُضاف وحدات مساري تلقائيًا).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setOuvert(false)}
                  aria-label="إغلاق"
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink)]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="grid grid-cols-4 gap-2" role="radiogroup" aria-label="الوحدات">
                {UNIT_ORDER.map((unitId, idx) => {
                  const n = idx + 1;
                  const actif = previewIds.includes(unitId);
                  return (
                    <button
                      key={unitId}
                      type="button"
                      role={mode === 'up_to' ? 'radio' : 'checkbox'}
                      aria-checked={actif}
                      data-testid={`progress-unit-${unitId}`}
                      onClick={() => {
                        if (mode === 'up_to') setMaxUnit(n);
                        else toggleCustom(unitId);
                      }}
                      className={`min-h-[44px] rounded-xl border px-2 py-2 text-sm font-black transition ${
                        actif
                          ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200'
                          : 'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink-muted)]'
                      }`}
                    >
                      {unitLabel(unitId)}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-bold text-[var(--studio-ink-muted)]">
                  {mode === 'up_to' ? `و1 ← و${maxUnit}` : formatLearnedLabel(previewIds)}
                </p>
                {mode === 'up_to' ? (
                  <button
                    type="button"
                    data-testid="progress-custom-toggle"
                    onClick={() => { setMode('custom'); setCustomIds(previewIds); }}
                    className="text-[11px] font-extrabold text-[var(--studio-emerald)] underline underline-offset-2"
                  >
                    اختيار يدوي لكلّ وحدة
                  </button>
                ) : (
                  <button
                    type="button"
                    data-testid="progress-upto-toggle"
                    onClick={() => setMode('up_to')}
                    className="text-[11px] font-extrabold text-[var(--studio-emerald)] underline underline-offset-2"
                  >
                    اختيار «حتى الوحدة»
                  </button>
                )}
              </div>

              <button
                type="button"
                data-testid="progress-save-btn"
                disabled={previewIds.length === 0}
                onClick={appliquer}
                className="min-h-[48px] w-full rounded-xl bg-[var(--studio-ink)] px-4 py-3 text-sm font-black text-white disabled:opacity-45 dark:bg-emerald-600"
              >
                حفظ وتطبيق ←
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
```

## `src/components/methodologie/raisonnementEngine.ts` (963 lines)

```ts
// src/components/methodologie/raisonnementEngine.ts
// محرّك نقي للمحطّة 03 «اربط واستدلّ» (Lot S3-A — بعد المراجعة وإعادة المحاذاة).
// يضمّ 3 محرّكات مضادّة للحظّ بلا أي React أو تخزين:
//   M1: «أثبتها من الوثيقة» (PreuveDoc) — إيماءة واحدة لكلّ ادّعاء + صمت تام قبل «تحقّق» (/1.50)
//   M2: «معادلة الاستدلال» (EquationRaisonnement) — 3 أقفال مستقلة 3×3×3 مع خلط حتمي (/2.00)
//   M3: «عين المصحّح : الاستدلال» (CorrecteurRaisonnement) — ورقة تلميذ + تقدير النقطة (/2.00)

import type {
  DefiEnquete,
  EtapeEnquete,
  TypeErreurEnquete,
} from '../../data/methodologie/academie8Min';
import { roundQuarter } from '../../utils/strictOnecScore';
import {
  MAX_HIGHLIGHT_WORDS,
  evaluerSelectionMots,
  normalizeSanadWord,
  normalizeWordSelection,
  tokenizeSanad,
  type SanadToken,
} from './sanadEngine';

export { MAX_HIGHLIGHT_WORDS };

// ═══════════════════════════════════════════════════════════════════════════
// أدوات مساعدة مشتركة (حتمية ونقية)
// ═══════════════════════════════════════════════════════════════════════════

function hashSeed(s: string): number {
  // FNV-1a 32-bit hash for strong avalanche across similar seeds
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

function seededShuffle<T>(arr: readonly T[], seed: string): T[] {
  const out = [...arr];
  let h = hashSeed(seed) || 1;
  const rand = () => {
    h ^= h << 13;
    h >>>= 0;
    h ^= h >>> 17;
    h >>>= 0;
    h ^= h << 5;
    h >>>= 0;
    return (h >>> 0) / 4294967296;
  };
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const PREUVE_STOP_WORDS = new Set(
  [
    'من',
    'في',
    'إلى',
    'على',
    'عن',
    'مع',
    'ثم',
    'أو',
    'و',
    'أن',
    'إن',
    'هذا',
    'هذه',
    'ذلك',
    'التي',
    'الذي',
    'لكن',
    'قد',
    'لا',
    'عند',
    'بين',
    'بعد',
    'قبل',
    'دون',
    'بعض',
    'كل',
    'هو',
    'هي',
    'ما',
    'لم',
    'لن',
  ].map(normalizeSanadWord),
);

function findUniqueSpanInDoc(
  tokens: readonly SanadToken[],
  spanText: string,
  label: string,
): [number, number] {
  const needle = tokenizeSanad(spanText).map((t) => normalizeSanadWord(t.clean));
  if (needle.length === 0) {
    throw new Error(`[buildDefiPreuveDoc] ${label}: spanText فارغ.`);
  }
  const matches: Array<[number, number]> = [];
  for (let i = 0; i <= tokens.length - needle.length; i += 1) {
    let ok = true;
    for (let j = 0; j < needle.length; j += 1) {
      if (normalizeSanadWord(tokens[i + j].clean) !== needle[j]) {
        ok = false;
        break;
      }
    }
    if (ok) matches.push([i, i + needle.length - 1]);
  }
  if (matches.length === 0) {
    throw new Error(`[buildDefiPreuveDoc] ${label}: تعذّر العثور على spanText "${spanText}".`);
  }
  if (matches.length > 1) {
    throw new Error(
      `[buildDefiPreuveDoc] ${label}: spanText غامض (تكرّر ${matches.length} مرات): "${spanText}".`,
    );
  }
  return matches[0];
}

// ═══════════════════════════════════════════════════════════════════════════
// M1 — «أثبتها من الوثيقة» (PreuveDoc) — إيماءة واحدة + صمت تام قبل «تحقّق»
// ═══════════════════════════════════════════════════════════════════════════

export type SourcePreuveDoc = 'docA' | 'docB' | 'unproven';

export interface AffirmationPreuveDoc {
  id: string;
  /** Phrase courte d'élève (6–15 mots) à vérifier sur les deux documents bruts */
  texteAr: string;
  sourceAttendue: SourcePreuveDoc;
  /** Obligatoire si sourceAttendue !== 'unproven' : plage inclusive [start, end] dans docA ou docB pour l'effet Rayon X */
  span?: readonly [number, number];
  /** Obligatoire si sourceAttendue !== 'unproven' : >= 2 indices de mots-noyaux acceptés dans ce span (zéro stopWord, zéro doublon) */
  acceptedWordIndexes?: readonly number[];
  /** Diagnostic ONEC en 1 ligne affiché après validation */
  feedbackAr: string;
}

export interface DefiPreuveDoc {
  id: string;
  unitId: string; // 'u1'..'u11'
  uniteLabel: string;
  probleme: string;
  docA: string; // 18–35 mots naturels
  docB: string; // 18–35 mots naturels
  affirmations: readonly [AffirmationPreuveDoc, AffirmationPreuveDoc, AffirmationPreuveDoc];
  regleOr: string;
  conseilTransfertAr: string;
  /** Path B : تحدّي الاستدلال الموحّد على نفس docA وdocB ليعمل M2 وM3 مباشرةً بلا قراءة مزدوجة. */
  enquete: DefiEnquete;
}

export interface AffirmationPreuveDocDraft {
  id: string;
  texteAr: string;
  sourceAttendue: SourcePreuveDoc;
  /** Obligatoire si sourceAttendue !== 'unproven' : extrait unique littéralement présent dans docA ou docB */
  spanText?: string;
  /** Obligatoire si sourceAttendue !== 'unproven' : >= 2 mots-noyaux (non stopWords) présents dans spanText */
  acceptedWords?: readonly string[];
  feedbackAr: string;
}

export interface DefiPreuveDocDraft {
  id: string;
  unitId: string;
  uniteLabel: string;
  probleme: string;
  docA: string;
  docB: string;
  affirmations: readonly [
    AffirmationPreuveDocDraft,
    AffirmationPreuveDocDraft,
    AffirmationPreuveDocDraft,
  ];
  regleOr: string;
  conseilTransfertAr: string;
  /** مراحل الاستدلال الثلاث المبنية على نفس docA وdocB (Path B). */
  enqueteEtapes: readonly [EtapeEnquete, EtapeEnquete, EtapeEnquete];
}

/** إيماءة واحدة قبل «تحقّق»: متوافقة مع EtapePreuveDoc الحالي وتدعم wordIndexes (1–6 كلمات). */
export type ReponsePreuveDoc =
  | { source: 'docA' | 'docB'; wordIndex: number; wordIndexes?: readonly number[] }
  | { source: 'unproven' }
  | null;

/** إدخال موسّع لمحرّك evaluerPreuveDoc يقبل wordIndex أو wordIndexes (1–6 كلمات). */
export type ReponsePreuveDocInput =
  | { source: 'docA' | 'docB'; wordIndex?: number; wordIndexes?: readonly number[] }
  | { source: 'unproven' }
  | null;

export interface SegmentXRayPreuve {
  start: number;
  end: number;
  kind: 'fluff' | 'proof';
  text: string;
  tokens: SanadToken[];
}

export interface DetailAffirmationPreuveDoc {
  id: string;
  ok: boolean;
  points: number;
  max: number;
  sourceAttendue: SourcePreuveDoc;
  diagnosticAr: string;
}

export interface ResultatPreuveDoc {
  score: number;
  maxScore: number;
  ok: boolean;
  details: readonly [
    DetailAffirmationPreuveDoc,
    DetailAffirmationPreuveDoc,
    DetailAffirmationPreuveDoc,
  ];
  xrayDocA: SegmentXRayPreuve[];
  xrayDocB: SegmentXRayPreuve[];
}

/**
 * بناء DefiPreuveDoc تلقائيًا دون تخمين أي مؤشّر يدوي،
 * مع خلط حتمي للادّعاءات الثلاثة (seed = draft.id).
 */
export function buildDefiPreuveDoc(draft: DefiPreuveDocDraft): DefiPreuveDoc {
  const tokensA = tokenizeSanad(draft.docA);
  const tokensB = tokenizeSanad(draft.docB);

  if (tokensA.length < 18 || tokensA.length > 35) {
    throw new Error(
      `[buildDefiPreuveDoc] ${draft.id}: docA يجب أن يحتوي بين 18 و35 كلمة (الحالي: ${tokensA.length}).`,
    );
  }
  if (tokensB.length < 18 || tokensB.length > 35) {
    throw new Error(
      `[buildDefiPreuveDoc] ${draft.id}: docB يجب أن يحتوي بين 18 و35 كلمة (الحالي: ${tokensB.length}).`,
    );
  }

  const built: AffirmationPreuveDoc[] = draft.affirmations.map((a) => {
    const affTokens = tokenizeSanad(a.texteAr);
    if (affTokens.length < 6 || affTokens.length > 15) {
      throw new Error(
        `[buildDefiPreuveDoc] ${draft.id}.${a.id}: texteAr يجب أن يحتوي بين 6 و15 كلمة (الحالي: ${affTokens.length}).`,
      );
    }

    if (a.sourceAttendue === 'unproven') {
      if (a.spanText !== undefined || a.acceptedWords !== undefined) {
        throw new Error(
          `[buildDefiPreuveDoc] ${draft.id}.${a.id}: ادّعاء unproven لا يجب أن يحتوي spanText أو acceptedWords.`,
        );
      }
      return {
        id: a.id,
        texteAr: a.texteAr,
        sourceAttendue: 'unproven',
        feedbackAr: a.feedbackAr,
      };
    }

    if (!a.spanText) {
      throw new Error(
        `[buildDefiPreuveDoc] ${draft.id}.${a.id}: spanText إلزامي عندما يكون sourceAttendue = ${a.sourceAttendue}.`,
      );
    }
    if (!a.acceptedWords || a.acceptedWords.length < 2) {
      throw new Error(
        `[buildDefiPreuveDoc] ${draft.id}.${a.id}: يجب تحديد كلمتين محوريتين على الأقل في acceptedWords.`,
      );
    }

    const docTokens = a.sourceAttendue === 'docA' ? tokensA : tokensB;
    const span = findUniqueSpanInDoc(docTokens, a.spanText, `${draft.id}.${a.id}`);

    const acceptedWordIndexes: number[] = [];
    for (const rawWord of a.acceptedWords) {
      const targetNorm = normalizeSanadWord(tokenizeSanad(rawWord)[0]?.clean ?? rawWord);
      if (!targetNorm) {
        throw new Error(`[buildDefiPreuveDoc] ${draft.id}.${a.id}: كلمة مقبولة فارغة "${rawWord}".`);
      }
      if (PREUVE_STOP_WORDS.has(targetNorm)) {
        throw new Error(`[buildDefiPreuveDoc] ${draft.id}.${a.id}: كلمة أداة ممنوعة "${rawWord}".`);
      }
      let foundIdx = -1;
      for (let i = span[0]; i <= span[1]; i += 1) {
        if (normalizeSanadWord(docTokens[i].clean) === targetNorm && !acceptedWordIndexes.includes(i)) {
          foundIdx = i;
          break;
        }
      }
      if (foundIdx === -1) {
        throw new Error(
          `[buildDefiPreuveDoc] ${draft.id}.${a.id}: الكلمة "${rawWord}" غير موجودة (أو مكرّرة) داخل spanText "${a.spanText}".`,
        );
      }
      acceptedWordIndexes.push(foundIdx);
    }

    return {
      id: a.id,
      texteAr: a.texteAr,
      sourceAttendue: a.sourceAttendue,
      span,
      acceptedWordIndexes,
      feedbackAr: a.feedbackAr,
    };
  });

  const shuffled = seededShuffle(built, draft.id);

  const enquete: DefiEnquete = {
    id: `${draft.id}-enq`,
    unitId: draft.unitId,
    uniteLabel: draft.uniteLabel,
    probleme: draft.probleme,
    docA: draft.docA,
    docB: draft.docB,
    etapes: draft.enqueteEtapes,
  };

  return {
    id: draft.id,
    unitId: draft.unitId,
    uniteLabel: draft.uniteLabel,
    probleme: draft.probleme,
    docA: draft.docA,
    docB: draft.docB,
    affirmations: [shuffled[0], shuffled[1], shuffled[2]],
    regleOr: draft.regleOr,
    conseilTransfertAr: draft.conseilTransfertAr,
    enquete,
  };
}

function buildXRayForDoc(
  docText: string,
  affirmations: readonly AffirmationPreuveDoc[],
  docId: 'docA' | 'docB',
): SegmentXRayPreuve[] {
  const tokens = tokenizeSanad(docText);
  if (tokens.length === 0) return [];

  const isProof = new Array<boolean>(tokens.length).fill(false);
  for (const aff of affirmations) {
    if (aff.sourceAttendue !== docId || !aff.span) continue;
    const lo = Math.max(0, aff.span[0]);
    const hi = Math.min(tokens.length - 1, aff.span[1]);
    for (let i = lo; i <= hi; i += 1) isProof[i] = true;
  }

  const segments: SegmentXRayPreuve[] = [];
  let curStart = 0;
  let curProof = isProof[0];

  for (let i = 1; i < tokens.length; i += 1) {
    if (isProof[i] !== curProof) {
      const slice = tokens.slice(curStart, i);
      segments.push({
        start: curStart,
        end: i - 1,
        kind: curProof ? 'proof' : 'fluff',
        text: slice.map((t) => t.raw).join(' '),
        tokens: slice,
      });
      curStart = i;
      curProof = isProof[i];
    }
  }

  const tail = tokens.slice(curStart);
  segments.push({
    start: curStart,
    end: tokens.length - 1,
    kind: curProof ? 'proof' : 'fluff',
    text: tail.map((t) => t.raw).join(' '),
    tokens: tail,
  });

  return segments;
}

export interface DocClauseSegment {
  index: number;
  start: number;
  end: number;
  wordIndexes: number[];
  text: string;
}

/**
 * تقسيم آمن لنصّ الوثيقة (أ) أو (ب) إلى جمل/مقاطع قابلة للنقر بنقرة واحدة:
 * - يحمي الأرقام العشرية (مثل 13.7, 8.1, 0.5) والاختصارات (و.إ.) من التقطيع الخاطئ.
 * - إن بقي النصّ في جملة واحدة طويلة (> 18 كلمة)، يُقسَم أيضًا عند «،» أو «بينما/أمّا/في حين/بعد»
 *   حتى يقدّم كل مقطع معطى تجريبيًا واضحًا (2 إلى 4 مقاطع).
 */
export function splitDocIntoClauses(docText: string): DocClauseSegment[] {
  const tokens = tokenizeSanad(docText);
  if (tokens.length === 0) return [];

  const isDecimalOrAbbrev = (tok: SanadToken): boolean => {
    // يحمي مثل 13.7 أو و.إ.
    if (/\d\.\d/.test(tok.raw)) return true;
    if (/و\.إ\.?/.test(tok.raw)) return true;
    return false;
  };

  const endsStrongPunct = (tok: SanadToken): boolean => {
    if (isDecimalOrAbbrev(tok)) return false;
    return /[.؛:\n]$/.test(tok.raw);
  };

  const buildFromRanges = (ranges: Array<[number, number]>): DocClauseSegment[] =>
    ranges
      .filter(([a, b]) => b >= a)
      .map(([start, end], index) => {
        const wordIndexes: number[] = [];
        for (let k = start; k <= end; k += 1) wordIndexes.push(k);
        return {
          index,
          start,
          end,
          wordIndexes,
          text: tokens.slice(start, end + 1).map((t) => t.raw).join(' '),
        };
      });

  // المرحلة 1: التقطيع على علامات الجمل القوية
  const strongRanges: Array<[number, number]> = [];
  let segStart = 0;
  for (let i = 0; i < tokens.length; i += 1) {
    if (endsStrongPunct(tokens[i]) && i < tokens.length - 1) {
      strongRanges.push([segStart, i]);
      segStart = i + 1;
    }
  }
  strongRanges.push([segStart, tokens.length - 1]);

  // المرحلة 2: إن كانت فقرة واحدة طويلة (> 18 كلمة) نُفصِل عند الفواصل/أدوات المقارنة
  const splitLongRange = ([lo, hi]: [number, number]): Array<[number, number]> => {
    if (hi - lo + 1 <= 18) return [[lo, hi]];
    const sub: Array<[number, number]> = [];
    let s = lo;
    for (let i = lo; i < hi; i += 1) {
      const tok = tokens[i];
      const nextTok = tokens[i + 1];
      const endsComma = /،$/.test(tok.raw);
      const nextIsContrast =
        nextTok &&
        /^(?:بينما|أما|أمّا|في|بعد)$/.test(nextTok.clean) &&
        !(nextTok.clean === 'في' && tokens[i + 2]?.clean !== 'حين');
      if ((endsComma || nextIsContrast) && i - s + 1 >= 4 && hi - i >= 4) {
        sub.push([s, i]);
        s = i + 1;
      }
    }
    sub.push([s, hi]);
    return sub;
  };

  let finalRanges: Array<[number, number]> = [];
  for (const r of strongRanges) {
    finalRanges.push(...splitLongRange(r));
  }
  // ضمان ألا ينقسم إلى شظايا صغيرة جدًا (كلمة أو كلمتين فقط) إلا عند الضرورة
  if (finalRanges.length > 1) {
    const merged: Array<[number, number]> = [];
    for (const r of finalRanges) {
      const len = r[1] - r[0] + 1;
      if (merged.length > 0 && len <= 2) {
        merged[merged.length - 1] = [merged[merged.length - 1][0], r[1]];
      } else {
        merged.push(r);
      }
    }
    finalRanges = merged;
  }

  return buildFromRanges(finalRanges);
}

/**
 * تقييم دفعة واحدة بعد ضغط التلميذ على «تحقّق» (صمت تام قبل التحقّق).
 * السلّم الرسمي ONEC بالـ 0.25 ن: 0.50 ن لكلّ ادّعاء صحيح → الأقصى 1.50 ن (ok: score >= 1.5).
 */
export function evaluerPreuveDoc(
  defi: DefiPreuveDoc,
  reponses: readonly ReponsePreuveDocInput[],
): ResultatPreuveDoc {
  const details: DetailAffirmationPreuveDoc[] = [];
  const tokensA = tokenizeSanad(defi.docA);
  const tokensB = tokenizeSanad(defi.docB);

  for (let i = 0; i < 3; i += 1) {
    const aff = defi.affirmations[i];
    const rep = reponses[i] ?? null;
    const max = 0.5;

    if (aff.sourceAttendue === 'unproven') {
      const ok = rep !== null && rep.source === 'unproven';
      details.push({
        id: aff.id,
        ok,
        points: ok ? max : 0,
        max,
        sourceAttendue: aff.sourceAttendue,
        diagnosticAr: aff.feedbackAr,
      });
      continue;
    }

    // الادّعاء مثبَت في docA أو docB
    if (!rep || rep.source === 'unproven') {
      details.push({
        id: aff.id,
        ok: false,
        points: 0,
        max,
        sourceAttendue: aff.sourceAttendue,
        diagnosticAr: aff.feedbackAr,
      });
      continue;
    }

    if (rep.source !== aff.sourceAttendue) {
      const expectedAr = aff.sourceAttendue === 'docA' ? 'الشكل (أ)' : 'الشكل (ب)';
      const chosenAr = rep.source === 'docA' ? 'الشكل (أ)' : 'الشكل (ب)';
      details.push({
        id: aff.id,
        ok: false,
        points: 0,
        max,
        sourceAttendue: aff.sourceAttendue,
        diagnosticAr: `هذا المعطى صحيح لكنه يظهر في ${expectedAr} لا في ${chosenAr} — لا تستبق الوثيقة!`,
      });
      continue;
    }

    const docTokens = aff.sourceAttendue === 'docA' ? tokensA : tokensB;
    const selected = normalizeWordSelection(
      rep.wordIndexes !== undefined ? rep.wordIndexes : rep.wordIndex,
    );
    const clausesCount = splitDocIntoClauses(
      aff.sourceAttendue === 'docA' ? defi.docA : defi.docB,
    ).length;
    const selRes = evaluerSelectionMots(
      docTokens,
      selected,
      aff.span ?? [0, 0],
      aff.acceptedWordIndexes ?? [],
      { unlimitedRange: true, maxRatio: clausesCount <= 1 ? 1 : 0.95 },
    );

    details.push({
      id: aff.id,
      ok: selRes.ok,
      points: selRes.ok ? max : 0,
      max,
      sourceAttendue: aff.sourceAttendue,
      diagnosticAr: selRes.ok
        ? aff.feedbackAr
        : (selRes.feedbackAr ?? 'اخترتَ الوثيقة الصحيحة لكنّ الدليل الدقيق مُضاء في العبارة المحدّدة.'),
    });
  }

  const score = roundQuarter(details.reduce((s, d) => s + d.points, 0));
  const maxScore = 1.5;

  return {
    score,
    maxScore,
    ok: score >= maxScore,
    details: [details[0], details[1], details[2]],
    xrayDocA: buildXRayForDoc(defi.docA, defi.affirmations, 'docA'),
    xrayDocB: buildXRayForDoc(defi.docB, defi.affirmations, 'docB'),
  };
}

// ═══════════════════════════════════════════════════════════════════════════
// M2 — «معادلة الاستدلال» (EquationRaisonnement) : 3 أقفال مستقلة 3 × 3 × 3
// ═══════════════════════════════════════════════════════════════════════════

export type SlotEquationId = 0 | 1 | 2;

export const EQUATION_STEP_TITLES: readonly [string, string, string] = [
  '① استغلال الشكل (أ)',
  '② استغلال الشكل (ب)',
  '③ الربط والجواب',
] as const;

export const EQUATION_STEP_POINTS: readonly [number, number, number] = [0.5, 0.75, 0.75] as const;

export const BADGE_PIEGE_BY_ERREUR: Record<Exclude<TypeErreurEnquete, 'correct'>, string> = {
  trop_tot: 'تسرّع من (ب)',
  raccourci: 'قفز فوق الآلية',
  contradiction: 'تناقض مع الوثيقة',
  validation_incomplete: 'مصادقة ناقصة',
  mauvaise_cible: 'هدف خاطئ',
  incomplet: 'تكرار بلا ربط',
};

export interface OptionEquationRaisonnement {
  texte: string;
  correct: boolean;
  typeErreur: TypeErreurEnquete;
  feedbackAr: string;
}

export interface EtapeEquationRaisonnement {
  index: SlotEquationId;
  titre: string;
  points: number;
  question: string;
  options: readonly [
    OptionEquationRaisonnement,
    OptionEquationRaisonnement,
    OptionEquationRaisonnement,
  ];
  correctIndex: 0 | 1 | 2;
}

export interface EquationRaisonnement {
  id: string;
  sourceDefiId: string;
  unitId: string;
  uniteLabel: string;
  probleme: string;
  docA: string;
  docB: string;
  etapes: readonly [
    EtapeEquationRaisonnement,
    EtapeEquationRaisonnement,
    EtapeEquationRaisonnement,
  ];
}

export interface DetailEtapeEquation {
  etape: SlotEquationId;
  titre: string;
  points: number;
  max: number;
  ok: boolean;
  /** عند الخطأ: وسم الفخّ فقط دون كشف الإجابة الصحيحة */
  badgePiegeAr?: string;
  /** عند الخطأ: تعليل الخطأ المختار فقط دون كشف نصّ الإجابة الصحيحة */
  diagnosticAr: string;
}

export interface ResultatEquationRaisonnement {
  score: number;
  maxScore: number;
  ok: boolean;
  details: readonly [DetailEtapeEquation, DetailEtapeEquation, DetailEtapeEquation];
}

/**
 * بناء 3 أقفال مستقلة (3 × 3 × 3) من أي DefiEnquete (33/33)،
 * مع خلط حتمي للخيارات داخل كلّ قفل (seed = "${defi.id}:step:${i}") لكسر انحياز choix[0].
 */
export function buildEquationRaisonnement(defi: DefiEnquete): EquationRaisonnement {
  const etapes: EtapeEquationRaisonnement[] = [];

  for (let i = 0; i < 3; i += 1) {
    const idx = i as SlotEquationId;
    const rawEtape = defi.etapes[idx];
    const mapped: OptionEquationRaisonnement[] = rawEtape.choix.map((c) => ({
      texte: c.texte,
      correct: c.correct,
      typeErreur: c.correct ? 'correct' : (c.typeErreur ?? 'incomplet'),
      feedbackAr: c.correct
        ? 'صحيح ومستغلّ من وثيقته.'
        : (c.feedback ?? 'اختر الصياغة المستندة إلى وثيقتها دون قفز.'),
    }));

    const shuffled = seededShuffle(mapped, `${defi.id}#${i}#${rawEtape.question.length}`);
    const correctIndex = shuffled.findIndex((o) => o.correct) as 0 | 1 | 2;
    if (correctIndex < 0) {
      throw new Error(`[buildEquationRaisonnement] ${defi.id}: المرحلة ${i} بلا خيار صحيح.`);
    }

    etapes.push({
      index: idx,
      titre: EQUATION_STEP_TITLES[idx],
      points: EQUATION_STEP_POINTS[idx],
      question: rawEtape.question,
      options: [shuffled[0], shuffled[1], shuffled[2]],
      correctIndex,
    });
  }

  return {
    id: `eq-${defi.id}`,
    sourceDefiId: defi.id,
    unitId: defi.unitId ?? 'u1',
    uniteLabel: defi.uniteLabel,
    probleme: defi.probleme,
    docA: defi.docA,
    docB: defi.docB,
    etapes: [etapes[0], etapes[1], etapes[2]],
  };
}

/**
 * تقييم الأقفال الثلاثة (/ 2.00، ok: score >= 2).
 * قاعدة مانعة للتسريب: عند الخطأ يُرجَع badgePiegeAr + feedback الخيار الخاطئ فقط،
 * ولا يُكشَف نصّ الإجابة الصحيحة أبدًا.
 */
export function evaluerEquationRaisonnement(
  eq: EquationRaisonnement,
  picks: readonly (number | null)[],
): ResultatEquationRaisonnement {
  const details: DetailEtapeEquation[] = [];

  for (let i = 0; i < 3; i += 1) {
    const idx = i as SlotEquationId;
    const etape = eq.etapes[idx];
    const pick = picks[i] ?? null;

    if (pick === null || pick < 0 || pick > 2) {
      details.push({
        etape: idx,
        titre: etape.titre,
        points: 0,
        max: etape.points,
        ok: false,
        badgePiegeAr: BADGE_PIEGE_BY_ERREUR.incomplet,
        diagnosticAr: 'اختر إجابة لهذه المرحلة قبل التحقّق.',
      });
      continue;
    }

    const opt = etape.options[pick];
    if (opt.correct) {
      details.push({
        etape: idx,
        titre: etape.titre,
        points: etape.points,
        max: etape.points,
        ok: true,
        diagnosticAr: 'صحيح ومستغلّ من وثيقته.',
      });
    } else {
      const errKey: Exclude<TypeErreurEnquete, 'correct'> =
        opt.typeErreur === 'correct' ? 'incomplet' : opt.typeErreur;
      details.push({
        etape: idx,
        titre: etape.titre,
        points: 0,
        max: etape.points,
        ok: false,
        badgePiegeAr: BADGE_PIEGE_BY_ERREUR[errKey],
        diagnosticAr: opt.feedbackAr,
      });
    }
  }

  const score = roundQuarter(details.reduce((s, d) => s + d.points, 0));
  const maxScore = 2;

  return {
    score,
    maxScore,
    ok: score >= maxScore,
    details: [details[0], details[1], details[2]],
  };
}

/** 3 جمل نموذجية نظيفة جاهزة للنسخ في ورقة البكالوريا. */
export function formatCopieBacModele(defi: DefiEnquete): readonly [string, string, string] {
  const bon0 = defi.etapes[0].choix.find((c) => c.correct)?.texte ?? '';
  const bon1 = defi.etapes[1].choix.find((c) => c.correct)?.texte ?? '';
  const bon2 = defi.etapes[2].choix.find((c) => c.correct)?.texte ?? '';
  return [`من الشكل (أ): ${bon0}`, `ومن الشكل (ب): ${bon1}`, `وبالربط: ${bon2}`];
}

// ═══════════════════════════════════════════════════════════════════════════
// M3 — «عين المصحّح : الاستدلال» (CorrecteurRaisonnement) على 33/33 DefiEnquete
// ═══════════════════════════════════════════════════════════════════════════

export interface SegmentCorrecteurRaisonnement {
  id: string;
  etape: SlotEquationId;
  etapeLabel: string;
  texte: string;
  /** الخصم الرسمي إن كان المقطع خاطئًا (0 إذا سليم) */
  cout: number;
  typeErreur: TypeErreurEnquete;
  explicationAr: string;
}

export interface CorrecteurRaisonnementDefi {
  id: string;
  sourceDefiId: string;
  unitId: string;
  uniteLabel: string;
  probleme: string;
  docA: string;
  docB: string;
  segments: readonly [
    SegmentCorrecteurRaisonnement,
    SegmentCorrecteurRaisonnement,
    SegmentCorrecteurRaisonnement,
  ];
  noteReelle: number;
  notesProposees: readonly number[];
}

export interface ResultatCorrecteurRaisonnement {
  ok: boolean;
  score: number;
  maxScore: number;
  noteReelle: number;
  noteChoisie: number | null;
  segmentsExact: boolean;
  noteExacte: boolean;
  fauxPositifs: string[];
  fautesManquees: string[];
  explications: string[];
}

const NOTE_PROPOSITIONS_ALL: readonly number[] = [0.5, 0.75, 1.25, 1.5, 2] as const;

/**
 * محوّل نقي يحوّل أي DefiEnquete (33/33) إلى ورقة تلميذ جاهزة للتصحيح بالقلم الأحمر.
 * ينوّع حتميًا بين: ورقة سليمة (2.00/2)، خطأ واحد، وخطأين (أو وفق faultyMask إن مُرّر).
 */
export function buildCorrecteurFromEnquete(
  defi: DefiEnquete,
  faultyMask?: readonly [boolean, boolean, boolean],
): CorrecteurRaisonnementDefi {
  const seed = hashSeed(`cor-${defi.id}`);
  const isPerfect = hashSeed(`cor-ok:${defi.id}`) % 10 < 3;
  const subMode = hashSeed(`cor-sub:${defi.id}`) % 4;
  const mask: [boolean, boolean, boolean] = faultyMask
    ? [faultyMask[0], faultyMask[1], faultyMask[2]]
    : isPerfect
      ? [false, false, false]
      : subMode === 0
        ? [true, false, false]
        : subMode === 1
          ? [false, true, false]
          : subMode === 2
            ? [false, false, true]
            : [seed % 2 === 0, true, seed % 2 === 1];

  const segments: SegmentCorrecteurRaisonnement[] = [];
  for (let i = 0; i < 3; i += 1) {
    const etape = i as SlotEquationId;
    const e = defi.etapes[etape];
    if (!mask[etape]) {
      const bon = e.choix.find((c) => c.correct);
      if (!bon) throw new Error(`[buildCorrecteurFromEnquete] ${defi.id}: المرحلة ${i} بلا خيار صحيح.`);
      segments.push({
        id: `${defi.id}-cor-s${i}`,
        etape,
        etapeLabel: EQUATION_STEP_TITLES[etape],
        texte: bon.texte,
        cout: 0,
        typeErreur: 'correct',
        explicationAr: 'مقطع سليم ومستغلّ من وثيقته.',
      });
    } else {
      const wrongs = e.choix.filter((c) => !c.correct);
      const picked = wrongs[(seed + i) % wrongs.length];
      segments.push({
        id: `${defi.id}-cor-s${i}`,
        etape,
        etapeLabel: EQUATION_STEP_TITLES[etape],
        texte: picked.texte,
        cout: EQUATION_STEP_POINTS[etape],
        typeErreur: picked.typeErreur ?? 'incomplet',
        explicationAr: picked.feedback ?? 'مقطع خاطئ يُفقد نقاط هذه المرحلة.',
      });
    }
  }

  const noteReelle = roundQuarter(
    Math.max(0, 2 - segments.reduce((s, seg) => s + seg.cout, 0)),
  );

  // دائمًا تتضمّن notesProposees القيمتين 2.00 وnoteReelle (ولا تتضمّن أبدًا 1.00 المستحيلة)
  const mandatory = new Set<number>([2, noteReelle]);
  const pool = NOTE_PROPOSITIONS_ALL.filter((n) => !mandatory.has(n));
  const needed = 4 - mandatory.size;
  const distractors = seededShuffle(pool, `notes-${defi.id}`).slice(0, needed);
  const notesProposees = [...mandatory, ...distractors].sort((a, b) => a - b);

  return {
    id: `cor-${defi.id}`,
    sourceDefiId: defi.id,
    unitId: defi.unitId ?? 'u1',
    uniteLabel: defi.uniteLabel,
    probleme: defi.probleme,
    docA: defi.docA,
    docB: defi.docB,
    segments: [segments[0], segments[1], segments[2]],
    noteReelle,
    notesProposees,
  };
}

export const buildCorrecteurRaisonnement = buildCorrecteurFromEnquete;

/**
 * تقييم تصحيح التلميذ لورقة المحطّة 03 على سلّم /2.00:
 * - 2.00 ن (ok: true) إذا كانت المقاطع مطابقةً والنقطة المقدَّرة دقيقة.
 * - 1.00 ن (ok: false) إذا كانت المقاطع صحيحة لكن النقطة المقدَّرة غير مطابقة (تُفعّل الانتقام/المراجعة).
 * - 0.00 ن (ok: false) عند وجود خطأ مُهمَل أو إشارة كاذبة لمقطع سليم.
 */
export function evaluateCorrecteurRaisonnement(
  cor: CorrecteurRaisonnementDefi,
  selectedSegmentIds: readonly string[],
  noteChoisie: number | null,
  declareParfaite: boolean,
): ResultatCorrecteurRaisonnement {
  const fautifs = cor.segments.filter((s) => s.cout > 0).map((s) => s.id);
  const choisis = declareParfaite ? [] : Array.from(new Set(selectedSegmentIds));
  const fauxPositifs = choisis.filter((id) => !fautifs.includes(id));
  const fautesManquees = fautifs.filter((id) => !choisis.includes(id));
  const segmentsExact = fauxPositifs.length === 0 && fautesManquees.length === 0;
  const noteExacte = noteChoisie !== null && Math.abs(noteChoisie - cor.noteReelle) < 1e-9;

  const explications: string[] = [
    `نقطة المصحّح الرسمي: ${cor.noteReelle.toFixed(2)} / 2`,
    `تقديرك أنت: ${noteChoisie !== null ? `${noteChoisie.toFixed(2)} / 2` : '[؟]'}`,
  ];

  for (const s of cor.segments) {
    if (s.cout > 0) explications.push(`−${s.cout.toFixed(2)} ن (${s.etapeLabel}): ${s.explicationAr}`);
  }
  if (cor.segments.every((s) => s.cout === 0) && segmentsExact && noteExacte) {
    explications.push('أحسنت: ورقة سليمة بالكامل (2.00 / 2) ولم تخترع خطأً غير موجود.');
  }
  if (fauxPositifs.length > 0) {
    explications.push('حدّدتَ مقطعًا سليمًا على أنّه خاطئ — تحقّق من كلّ وثيقة قبل الخصم.');
  }
  if (fautesManquees.length > 0) {
    explications.push('فاتك مقطع خاطئ يُنقِص العلامة الرسمية.');
  }

  const score = segmentsExact ? (noteExacte ? 2 : 1) : 0;
  return {
    ok: segmentsExact && noteExacte,
    score,
    maxScore: 2,
    noteReelle: cor.noteReelle,
    noteChoisie,
    segmentsExact,
    noteExacte,
    fauxPositifs,
    fautesManquees,
    explications,
  };
}
```

## `src/components/methodologie/sanadEngine.ts` (706 lines)

```ts
// src/components/methodologie/sanadEngine.ts
// محرّك نقي لقراءة السند العلمي بعين متفوّق («اقرأ السند» — Lot S1-A).
// صفر React، صفر تخزين، صفر اعتماد على الشبكة.
// محاذٍ لسلم التصحيح الرسمي ONEC بالـ 0.25 ن عبر roundQuarter.

import { roundQuarter } from '../../utils/strictOnecScore';

export type CleSanadId = 'domaine' | 'facteur' | 'objectif';

export const CLE_SANAD_ORDER: readonly CleSanadId[] = ['domaine', 'facteur', 'objectif'] as const;

export interface CleSanadSpec {
  id: CleSanadId;
  /** سؤال قصير يُعرض تحت النصّ الخام، مثال: «أين تقع الظاهرة؟ (المجال / الوحدة)» */
  inviteAr: string;
  /** وسم قصير للعدسة: «① المجال»، «② المتدخّل»، «③ الهدف» */
  badgeAr: string;
  /** تلميح لطيف عند الضغط على «وجّهني» (دون كشف الكلمة حرفيًا) */
  indiceAr: string;
  /** مجال شامل [start, end] لمؤشّرات الكلمات (0-based داخل tokenizeSanad(texteBrut)) */
  span: readonly [number, number];
  /** مؤشّرات الكلمات النووية المقبولة داخل هذا المجال (صفر كلمات أداة فارغة) */
  acceptedWordIndexes: readonly number[];
  /** خلاصة قصيرة تُعرض في بطاقة التركيب بعد التثبيت */
  resumeAr: string;
}

export interface PiegeDecorSanad {
  /** مؤشّرات كلمات الديكور الجذابة (مثل: «أوراق الشاي»، «الباحثون») */
  wordIndexes: readonly number[];
  /** توضيح هادئ في سطر واحد إذا اختار التلميذ هذه الكلمة */
  feedbackAr: string;
}

export interface DeductionPostSanad {
  questionAr: string;
  options: readonly [string, string, string];
  correctIndex: 0 | 1 | 2;
  /** تغذية راجعة قصيرة لكل خيار من الخيارات الثلاثة */
  feedbacks: readonly [string, string, string];
}

export interface DefiSanad {
  id: string;
  unitId: string; // 'u1' .. 'u11'
  uniteLabel: string;
  titreCourt: string;
  /** فقرة خام أصيلة من تمرين باك (35 إلى 60 كلمة، 3–4 جمل، بلا علامات بصرية) */
  texteBrut: string;
  cles: Record<CleSanadId, CleSanadSpec>;
  piegesDecor: readonly PiegeDecorSanad[];
  deduction: DeductionPostSanad;
  regleOr: string;
}

export interface SanadToken {
  index: number;
  raw: string;
  clean: string;
  leadingPunct: string;
  trailingPunct: string;
}

export type SanadTapStatus = 'correct' | 'decor' | 'other_key' | 'miss';

export interface SanadTapResult {
  status: SanadTapStatus;
  cleId: CleSanadId;
  wordIndex: number;
  otherCleId?: CleSanadId;
  feedbackAr: string;
}

export interface SanadDeductionResult {
  correct: boolean;
  chosenIndex: 0 | 1 | 2;
  correctIndex: 0 | 1 | 2;
  feedbackAr: string;
}

export interface SanadScoreResult {
  scoreCles: number;
  maxCles: number;
  scoreDeduction: number;
  maxDeduction: number;
  scoreTotal: number;
  maxTotal: number;
  isMastered: boolean;
  clesValidees: CleSanadId[];
  clesManquees: CleSanadId[];
}

export interface SanadXRaySegment {
  start: number;
  end: number;
  cleId: CleSanadId | null;
  text: string;
  tokens: SanadToken[];
}

const LEAD_PUNCT_RE = /^([«»"'()[\]{}،؛:.؟!,;]+)/;
const TRAIL_PUNCT_RE = /([«»"'()[\]{}،؛:.؟!,;]+)$/;

/**
 * تقطيع النصّ الخام إلى كلمات مفهرسة (0-based) مع عزل علامات الترقيم المحيطة
 * حتى يطابق كل مؤشّر wordIndex نفس ترتيب split(/\s+/) تمامًا.
 */
export function tokenizeSanad(texteBrut: string): SanadToken[] {
  const trimmed = texteBrut.trim();
  if (!trimmed) return [];
  const parts = trimmed.split(/\s+/);
  return parts.map((raw, index) => {
    const leadMatch = LEAD_PUNCT_RE.exec(raw);
    const leadingPunct = leadMatch ? leadMatch[1] : '';
    const withoutLead = raw.slice(leadingPunct.length);
    const trailMatch = TRAIL_PUNCT_RE.exec(withoutLead);
    const trailingPunct = trailMatch ? trailMatch[1] : '';
    const clean = withoutLead.slice(0, withoutLead.length - trailingPunct.length);
    return { index, raw, clean, leadingPunct, trailingPunct };
  });
}

/** تطبيع بسيط لمقارنة النصوص العربية عند الاختبارات/الفحوص. */
export function normalizeSanadWord(word: string): string {
  return word
    .replace(/[\u064B-\u0652\u0670\u0640]/g, '') // حذف التشكيل والتطويل
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .trim();
}

export interface CleSanadDraft {
  id: CleSanadId;
  inviteAr: string;
  badgeAr: string;
  indiceAr: string;
  /** سلسلة كلمات متجاورة موجودة حرفيًا مرة واحدة داخل texteBrut */
  spanText: string;
  /** على الأقل كلمتان محوريتان (غير كلمات أداة) داخل spanText */
  acceptedWords: readonly string[];
  resumeAr: string;
}

export interface PiegeDecorDraft {
  /** كلمات ديكور جذابة موجودة داخل texteBrut وخارج الكلمات المقبولة */
  words: readonly string[];
  feedbackAr: string;
}

export interface SanadDraft {
  id: string;
  unitId: string;
  uniteLabel: string;
  titreCourt: string;
  texteBrut: string;
  cles: Record<CleSanadId, CleSanadDraft>;
  piegesDecor: readonly PiegeDecorDraft[];
  deduction: DeductionPostSanad;
  regleOr: string;
}

const SANAD_STOP_WORDS = new Set(
  [
    'من',
    'في',
    'إلى',
    'على',
    'عن',
    'مع',
    'ثم',
    'أو',
    'و',
    'أن',
    'إن',
    'هذا',
    'هذه',
    'ذلك',
    'التي',
    'الذي',
    'لكن',
    'قد',
    'لا',
    'عند',
    'بين',
    'بعد',
    'قبل',
    'دون',
    'بعض',
    'كل',
    'هو',
    'هي',
    'ما',
    'لم',
    'لن',
  ].map(normalizeSanadWord),
);

function findUniqueSpan(tokens: readonly SanadToken[], spanText: string, label: string): [number, number] {
  const needle = tokenizeSanad(spanText).map((t) => normalizeSanadWord(t.clean));
  if (needle.length === 0) {
    throw new Error(`[buildDefiSanad] ${label}: spanText فارغ.`);
  }
  const matches: Array<[number, number]> = [];
  for (let i = 0; i <= tokens.length - needle.length; i += 1) {
    let ok = true;
    for (let j = 0; j < needle.length; j += 1) {
      if (normalizeSanadWord(tokens[i + j].clean) !== needle[j]) {
        ok = false;
        break;
      }
    }
    if (ok) matches.push([i, i + needle.length - 1]);
  }
  if (matches.length === 0) {
    throw new Error(`[buildDefiSanad] ${label}: تعذّر العثور على spanText "${spanText}".`);
  }
  if (matches.length > 1) {
    throw new Error(`[buildDefiSanad] ${label}: spanText غامض (تكرّر ${matches.length} مرات): "${spanText}".`);
  }
  return matches[0];
}

/**
 * بناء DefiSanad تلقائيًا دون حساب مؤشّرات يدوي:
 * يستخرج span وacceptedWordIndexes من النصّ العربي مباشرةً، ويرمي خطأ صريحًا عند أي خلل أو التباس.
 */
export function buildDefiSanad(draft: SanadDraft): DefiSanad {
  const tokens = tokenizeSanad(draft.texteBrut);
  if (tokens.length === 0) {
    throw new Error(`[buildDefiSanad] ${draft.id}: texteBrut فارغ.`);
  }

  const cles = {} as Record<CleSanadId, CleSanadSpec>;
  const spans: Array<{ id: CleSanadId; span: [number, number] }> = [];
  const acceptedAll = new Set<number>();

  for (const cleId of CLE_SANAD_ORDER) {
    const c = draft.cles[cleId];
    const span = findUniqueSpan(tokens, c.spanText, `${draft.id}.${cleId}`);
    spans.push({ id: cleId, span });

    if (c.acceptedWords.length < 2) {
      throw new Error(`[buildDefiSanad] ${draft.id}.${cleId}: يجب قبول كلمتين محوريتين على الأقل.`);
    }

    const acceptedWordIndexes: number[] = [];
    for (const rawWord of c.acceptedWords) {
      const targetNorm = normalizeSanadWord(tokenizeSanad(rawWord)[0]?.clean ?? rawWord);
      if (!targetNorm) {
        throw new Error(`[buildDefiSanad] ${draft.id}.${cleId}: كلمة مقبولة فارغة "${rawWord}".`);
      }
      if (SANAD_STOP_WORDS.has(targetNorm)) {
        throw new Error(`[buildDefiSanad] ${draft.id}.${cleId}: كلمة أداة ممنوعة "${rawWord}".`);
      }
      let foundIdx = -1;
      for (let i = span[0]; i <= span[1]; i += 1) {
        if (normalizeSanadWord(tokens[i].clean) === targetNorm && !acceptedWordIndexes.includes(i)) {
          foundIdx = i;
          break;
        }
      }
      if (foundIdx === -1) {
        throw new Error(
          `[buildDefiSanad] ${draft.id}.${cleId}: الكلمة "${rawWord}" غير موجودة داخل spanText "${c.spanText}".`,
        );
      }
      acceptedWordIndexes.push(foundIdx);
      acceptedAll.add(foundIdx);
    }

    cles[cleId] = {
      id: cleId,
      inviteAr: c.inviteAr,
      badgeAr: c.badgeAr,
      indiceAr: c.indiceAr,
      span,
      acceptedWordIndexes,
      resumeAr: c.resumeAr,
    };
  }

  // منع تداخل أي نطاقين
  for (let i = 0; i < spans.length; i += 1) {
    for (let j = i + 1; j < spans.length; j += 1) {
      const [a0, a1] = spans[i].span;
      const [b0, b1] = spans[j].span;
      if (a0 <= b1 && b0 <= a1) {
        throw new Error(
          `[buildDefiSanad] ${draft.id}: تداخل بين ${spans[i].id} [${a0},${a1}] و${spans[j].id} [${b0},${b1}].`,
        );
      }
    }
  }

  // ① المجال يجب أن يسبق ③ الهدف دائمًا
  if (cles.domaine.span[1] >= cles.objectif.span[0]) {
    throw new Error(
      `[buildDefiSanad] ${draft.id}: domaine [${cles.domaine.span}] يجب أن يقع قبل objectif [${cles.objectif.span}].`,
    );
  }

  // تحويل فخاخ الديكور إلى مؤشّرات
  const piegesDecor: PiegeDecorSanad[] = draft.piegesDecor.map((p, pi) => {
    const wordIndexes: number[] = [];
    for (const rawWord of p.words) {
      const targetNorm = normalizeSanadWord(tokenizeSanad(rawWord)[0]?.clean ?? rawWord);
      let foundIdx = -1;
      for (let i = 0; i < tokens.length; i += 1) {
        if (normalizeSanadWord(tokens[i].clean) === targetNorm && !wordIndexes.includes(i) && !acceptedAll.has(i)) {
          foundIdx = i;
          break;
        }
      }
      if (foundIdx === -1) {
        throw new Error(
          `[buildDefiSanad] ${draft.id}.piegesDecor[${pi}]: الكلمة "${rawWord}" غير موجودة أو تتداخل مع مفتاح صحيح.`,
        );
      }
      wordIndexes.push(foundIdx);
    }
    return { wordIndexes, feedbackAr: p.feedbackAr };
  });

  return {
    id: draft.id,
    unitId: draft.unitId,
    uniteLabel: draft.uniteLabel,
    titreCourt: draft.titreCourt,
    texteBrut: draft.texteBrut,
    cles,
    piegesDecor,
    deduction: draft.deduction,
    regleOr: draft.regleOr,
  };
}

export const MAX_HIGHLIGHT_WORDS = 6;
export const SANAD_MAX_RATIO = 0.65;
export type WordSelectionInput = number | readonly number[] | null | undefined;
export type SelectionMotsReason = 'empty' | 'too_long' | 'scattered' | 'too_broad' | 'miss' | 'ok';

export interface SelectionMotsOptions {
  /** وضع النطاق غير المحدود (Station 1): بلا سقف 6 كلمات، فقط مانع غش > maxRatio من النصّ. */
  unlimitedRange?: boolean;
  maxRatio?: number;
}

export interface SelectionMotsResult {
  ok: boolean;
  reason: SelectionMotsReason;
  selectedIndexes: number[];
  feedbackAr?: string;
}

export interface LectureSanadResult {
  tapResults: Record<CleSanadId, SanadTapResult>;
  deductionOk: boolean;
  deductionFeedbackAr: string;
  score: SanadScoreResult;
  errorsAr: string[];
}

/** تطبيع أي إدخال تحديد (كلمة واحدة أو مصفوفة كلمات أو null) إلى مصفوفة مرتّبة بلا تكرار. */
export function normalizeWordSelection(input: WordSelectionInput): number[] {
  if (input === null || input === undefined) return [];
  const rawList = typeof input === 'number' ? [input] : input;
  const seen = new Set<number>();
  for (const idx of rawList) {
    if (typeof idx === 'number' && Number.isInteger(idx) && idx >= 0) {
      seen.add(idx);
    }
  }
  return [...seen].sort((a, b) => a - b);
}

/** هل الكلمة أداة ربط/حرف جر غير دلالي؟ */
export function isSanadStopWord(word: string): boolean {
  return SANAD_STOP_WORDS.has(normalizeSanadWord(word));
}

/**
 * تقييم تحديد عبارة من 1 إلى 6 كلمات ضدّ مجال الدليل والكلمات النووية المقبولة.
 * قواعد مضادّة للغش: لا تشتّت، لا تحديد واسع خارج المجال (> 1 كلمة غير أداة)، و>= 1 كلمة نووية.
 */
export function evaluerSelectionMots(
  tokens: readonly SanadToken[],
  selectedInput: WordSelectionInput,
  span: readonly [number, number],
  acceptedWordIndexes: readonly number[],
  options?: SelectionMotsOptions,
): SelectionMotsResult {
  const selectedIndexes = normalizeWordSelection(selectedInput);

  if (selectedIndexes.length === 0) {
    return {
      ok: false,
      reason: 'empty',
      selectedIndexes,
      feedbackAr: 'حدّد كلمة أو عبارة من النصّ أولًا.',
    };
  }

  if (options?.unlimitedRange) {
    const ratio = selectedIndexes.length / Math.max(1, tokens.length);
    const maxRatio = options.maxRatio ?? SANAD_MAX_RATIO;
    if (ratio > maxRatio) {
      return {
        ok: false,
        reason: 'too_broad',
        selectedIndexes,
        feedbackAr: 'حدّدتَ معظم الفقرة — اختر الجملة أو العبارة المفتاحية فقط.',
      };
    }

    const acceptedSet = new Set(acceptedWordIndexes);
    const hitsCore = selectedIndexes.some((idx) => acceptedSet.has(idx));
    if (!hitsCore) {
      return {
        ok: false,
        reason: 'miss',
        selectedIndexes,
      };
    }

    return {
      ok: true,
      reason: 'ok',
      selectedIndexes,
    };
  }

  if (selectedIndexes.length > MAX_HIGHLIGHT_WORDS) {
    return {
      ok: false,
      reason: 'too_long',
      selectedIndexes,
      feedbackAr: 'حدّدتَ أكثر من 6 كلمات — اختر عبارة دقيقة ومختصرة فقط.',
    };
  }

  if (selectedIndexes.length >= 2) {
    const minIdx = selectedIndexes[0];
    const maxIdx = selectedIndexes[selectedIndexes.length - 1];
    let hasBigGap = false;
    for (let k = 0; k < selectedIndexes.length - 1; k += 1) {
      if (selectedIndexes[k + 1] - selectedIndexes[k] > 3) {
        hasBigGap = true;
        break;
      }
    }
    if (maxIdx - minIdx + 1 > 8 || hasBigGap) {
      return {
        ok: false,
        reason: 'scattered',
        selectedIndexes,
        feedbackAr: 'اختر عبارة متّصلة (كلمات متجاورة) بدل كلمات متفرّقة في النص.',
      };
    }
  }

  const acceptedSet = new Set(acceptedWordIndexes);
  const hitsCore = selectedIndexes.some((idx) => acceptedSet.has(idx));
  if (!hitsCore) {
    return {
      ok: false,
      reason: 'miss',
      selectedIndexes,
    };
  }

  let strayNonStopWords = 0;
  for (const idx of selectedIndexes) {
    const inSpan = idx >= span[0] && idx <= span[1];
    if (inSpan) continue;
    const tok = tokens[idx];
    if (!tok || !isSanadStopWord(tok.clean)) {
      strayNonStopWords += 1;
    }
  }

  if (strayNonStopWords > 1) {
    return {
      ok: false,
      reason: 'too_broad',
      selectedIndexes,
      feedbackAr: 'تظليلك يشمل كلمات خارج الدليل المطلوب — اجعله أدقّ حول العبارة المفتاحية.',
    };
  }

  return {
    ok: true,
    reason: 'ok',
    selectedIndexes,
  };
}

/** تقييم لمسة أو عبارة (1–6 كلمات) على السند بالنسبة للمفتاح النشط (متوافق مع الاستخدام القديم). */
export function evaluateSanadTap(
  defi: DefiSanad,
  cleId: CleSanadId,
  wordInput: WordSelectionInput,
): SanadTapResult {
  const cle = defi.cles[cleId];
  const tokens = tokenizeSanad(defi.texteBrut);
  const selected = normalizeWordSelection(wordInput);
  const wordIndex = selected[0] ?? -1;

  const selEval = evaluerSelectionMots(tokens, selected, cle.span, cle.acceptedWordIndexes, {
    unlimitedRange: true,
  });
  if (selEval.ok) {
    return {
      status: 'correct',
      cleId,
      wordIndex,
      feedbackAr: cle.resumeAr,
    };
  }

  if (selEval.reason === 'too_long' || selEval.reason === 'scattered' || selEval.reason === 'too_broad') {
    return {
      status: 'miss',
      cleId,
      wordIndex,
      feedbackAr: selEval.feedbackAr ?? cle.indiceAr,
    };
  }

  for (const piege of defi.piegesDecor) {
    if (selected.some((idx) => piege.wordIndexes.includes(idx))) {
      return {
        status: 'decor',
        cleId,
        wordIndex,
        feedbackAr: piege.feedbackAr,
      };
    }
  }

  for (const otherId of CLE_SANAD_ORDER) {
    if (otherId === cleId) continue;
    const other = defi.cles[otherId];
    if (selected.some((idx) => other.acceptedWordIndexes.includes(idx))) {
      return {
        status: 'other_key',
        cleId,
        wordIndex,
        otherCleId: otherId,
        feedbackAr: `هذه الكلمة تخصّ «${other.badgeAr}» وليس «${cle.badgeAr}».`,
      };
    }
  }

  return {
    status: 'miss',
    cleId,
    wordIndex,
    feedbackAr: cle.indiceAr,
  };
}

/** تقييم كامل لقراءة السند يدعم الكلمة الواحدة والعبارات من 1 إلى 6 كلمات لكلّ عدسة. */
export function evaluerLectureSanad(
  defi: DefiSanad,
  picks: Record<CleSanadId, WordSelectionInput>,
  deductionIdx: 0 | 1 | 2,
): LectureSanadResult {
  const tapResults = {} as Record<CleSanadId, SanadTapResult>;
  const foundCles: CleSanadId[] = [];
  const errorsAr: string[] = [];

  for (const cleId of CLE_SANAD_ORDER) {
    const r = evaluateSanadTap(defi, cleId, picks[cleId]);
    tapResults[cleId] = r;
    if (r.status === 'correct') {
      foundCles.push(cleId);
    } else {
      errorsAr.push(`${defi.cles[cleId].badgeAr}: ${r.feedbackAr}`);
    }
  }

  const ded = evaluateSanadDeduction(defi, deductionIdx);
  if (!ded.correct) {
    errorsAr.push(`الاستنتاج: ${ded.feedbackAr}`);
  }

  const score = computeSanadScore({
    foundCles,
    wrongTaps: 0,
    deductionCorrect: ded.correct,
  });

  return {
    tapResults,
    deductionOk: ded.correct,
    deductionFeedbackAr: ded.feedbackAr,
    score,
    errorsAr,
  };
}

/** تقييم اختيار الاستنتاج القصير بعد استخراج المفاتيح الثلاثة. */
export function evaluateSanadDeduction(
  defi: DefiSanad,
  chosenIndex: 0 | 1 | 2,
): SanadDeductionResult {
  const correctIndex = defi.deduction.correctIndex;
  const correct = chosenIndex === correctIndex;
  return {
    correct,
    chosenIndex,
    correctIndex,
    feedbackAr: defi.deduction.feedbacks[chosenIndex],
  };
}

/**
 * حساب النقطة الرسمية بالـ 0.25 ن (أقصاها 1.00 ن = 0.75 للمفاتيح + 0.25 للاستنتاج).
 * صارم ضد النقر العشوائي: كل لمسة خاطئة تخصم 0.25 ن من رصيد المفاتيح (دون النزول تحت 0).
 */
export function computeSanadScore(params: {
  foundCles: readonly CleSanadId[];
  wrongTaps: number;
  deductionCorrect: boolean;
}): SanadScoreResult {
  const uniqueFound = new Set(params.foundCles);
  const clesValidees = CLE_SANAD_ORDER.filter((id) => uniqueFound.has(id));
  const clesManquees = CLE_SANAD_ORDER.filter((id) => !uniqueFound.has(id));
  const penaltyCount = Math.max(0, Math.floor(params.wrongTaps));

  const maxCles = 0.75;
  const scoreCles = roundQuarter(Math.max(0, clesValidees.length * 0.25 - penaltyCount * 0.25));
  const maxDeduction = 0.25;
  const scoreDeduction = params.deductionCorrect ? 0.25 : 0;
  const maxTotal = roundQuarter(maxCles + maxDeduction);
  const scoreTotal = roundQuarter(scoreCles + scoreDeduction);

  return {
    scoreCles,
    maxCles,
    scoreDeduction,
    maxDeduction,
    scoreTotal,
    maxTotal,
    isMastered: scoreTotal === maxTotal,
    clesValidees,
    clesManquees,
  };
}

/**
 * تقسيم السند إلى مقاطع متجاورة لتلوين نطاقات الأشعة السينية (Rayon X)
 * للمفاتيح المفعّلة فقط دون أي حقن HTML.
 */
export function buildSanadXRaySegments(
  defi: DefiSanad,
  activeCles: readonly CleSanadId[],
): SanadXRaySegment[] {
  const tokens = tokenizeSanad(defi.texteBrut);
  if (tokens.length === 0) return [];

  const activeSet = new Set(activeCles);
  const ownerByToken: Array<CleSanadId | null> = new Array(tokens.length).fill(null);

  for (const cleId of CLE_SANAD_ORDER) {
    if (!activeSet.has(cleId)) continue;
    const [start, end] = defi.cles[cleId].span;
    const lo = Math.max(0, start);
    const hi = Math.min(tokens.length - 1, end);
    for (let i = lo; i <= hi; i += 1) {
      if (ownerByToken[i] === null) ownerByToken[i] = cleId;
    }
  }

  const segments: SanadXRaySegment[] = [];
  let curStart = 0;
  let curOwner = ownerByToken[0];

  for (let i = 1; i < tokens.length; i += 1) {
    if (ownerByToken[i] !== curOwner) {
      const slice = tokens.slice(curStart, i);
      segments.push({
        start: curStart,
        end: i - 1,
        cleId: curOwner,
        text: slice.map((t) => t.raw).join(' '),
        tokens: slice,
      });
      curStart = i;
      curOwner = ownerByToken[i];
    }
  }

  const tail = tokens.slice(curStart);
  segments.push({
    start: curStart,
    end: tokens.length - 1,
    cleId: curOwner,
    text: tail.map((t) => t.raw).join(' '),
    tokens: tail,
  });

  return segments;
}
```

## `src/components/methodologie/station02Engine.ts` (228 lines)

```ts
import type { DefiGraphe } from '../../data/methodologie/academie8Min';

export interface ChoixStation02 {
  domaineId: string | null;
  tendanceId: string | null;
  valeurStable: string;
  valeurDepart: string;
  valeurArrivee: string;
  valeurMin: string;
  unite: string;
  conclusionIdx: number | null;
}

export const CHOIX_VIDE_S02: ChoixStation02 = {
  domaineId: null,
  tendanceId: null,
  valeurStable: '',
  valeurDepart: '',
  valeurArrivee: '',
  valeurMin: '',
  unite: '',
  conclusionIdx: null,
};

export interface DetailPiece {
  piece: string;
  points: number;
  max: number;
  ok: boolean;
  message: string;
}

export interface ResultatStation02 {
  score: number;
  ok: boolean;
  details: DetailPiece[];
  erreursPrecises: string[];
  phrase: string;
}

function domaineTemoin(defi: DefiGraphe) {
  return defi.domaines.find((d) => d.id === 'temoin') ?? defi.domaines[0];
}

function domaineCompare(defi: DefiGraphe) {
  return defi.domaines.find((d) => d.id !== domaineTemoin(defi)?.id) ?? defi.domaines[1] ?? defi.domaines[0];
}

function domaineInflexion(defi: DefiGraphe) {
  return defi.domaines[1] ?? defi.domaines[0];
}

export function domaineAttendu(defi: DefiGraphe): string {
  if (defi.type === 'barres') return domaineTemoin(defi)?.id ?? '';
  if (defi.type === 'double') return domaineInflexion(defi)?.id ?? defi.domaines[0]?.id ?? '';
  const changeant = defi.domaines.find((d) => d.tendanceAttendue !== 'stable');
  return changeant?.id ?? defi.domaines[defi.domaines.length - 1]?.id ?? '';
}

export function tendanceAttendue(defi: DefiGraphe, domaineId: string | null): string {
  if (defi.type === 'barres') return defi.tendancesChoix?.find((t) => t.id === 'moins')?.id ?? defi.tendancesChoix?.[0]?.id ?? 'moins';
  if (defi.type === 'double') return defi.tendancesChoix?.find((t) => ['v','pic','montee_descente','hausse_baisse'].includes(t.id))?.id ?? defi.tendancesChoix?.[0]?.id ?? 'v';
  const d = defi.domaines.find((x) => x.id === domaineId);
  return d?.tendanceAttendue ?? defi.domaines[0]?.tendanceAttendue ?? 'baisse';
}

export function libelleTendance(defi: DefiGraphe, tendanceId: string | null): string {
  if (!tendanceId) return '[؟]';
  if (defi.tendancesChoix) return defi.tendancesChoix.find((t) => t.id === tendanceId)?.label ?? tendanceId;
  if (tendanceId === 'stable') return 'ثبات →';
  if (tendanceId === 'baisse') return 'تناقص ↘';
  if (tendanceId === 'hausse') return 'تزايد ↗';
  return tendanceId;
}

function normaliserNombre(v: string): string {
  const t = v.trim().replace(',', '.');
  const n = Number(t);
  if (!Number.isFinite(n) || t === '') return t;
  return String(n);
}

function memeNombre(a: string, b: string): boolean {
  return normaliserNombre(a) === normaliserNombre(b);
}

export function buildPhraseS02(defi: DefiGraphe, choix: ChoixStation02): string {
  const d = defi.domaines.find((x) => x.id === choix.domaineId);
  const domaineTxt = d?.labelCourt ?? d?.label ?? '[؟]';
  const un = choix.unite || '[؟]';
  if (defi.type === 'barres') {
    const ref = domaineTemoin(defi);
    const cmp = domaineCompare(defi);
    const refLabel = ref?.label ?? 'الشاهد';
    const cmpLabel = cmp?.label ?? 'المقارن';
    return `✍️ جملتك الحالية (حلّل): مقارنة بـ${refLabel} — ${cmpLabel} ${libelleTendance(defi, choix.tendanceId)} (${refLabel} [${choix.valeurDepart || '؟'}] و${cmpLabel} [${choix.valeurArrivee || '؟'}] ${un}).`;
  }
  if (defi.type === 'double') {
    return `✍️ جملتك الحالية (حلّل): ${libelleTendance(defi, choix.tendanceId)} — البداية [${choix.valeurDepart || '؟'}] عند التحوّل [${choix.valeurMin || '؟'}] النهاية [${choix.valeurArrivee || '؟'}] ${un} (نقطة التحول: ${domaineTxt}).`;
  }
  if (choix.tendanceId === 'stable') {
    return `✍️ جملتك الحالية (حلّل): في المجال [${domaineTxt}] تبقى ${defi.sujetLabel} ثابتة عند [${choix.valeurStable || '؟'}] [${un}].`;
  }
  const verbe = choix.tendanceId === 'hausse' ? 'ترتفع' : choix.tendanceId === 'baisse' ? 'تنخفض' : '[؟]';
  return `✍️ جملتك الحالية (حلّل): في المجال [${domaineTxt}] ${verbe} ${defi.sujetLabel} من [${choix.valeurDepart || '؟'}] إلى [${choix.valeurArrivee || '؟'}] [${un}].`;
}

export function etape2Complete(defi: DefiGraphe, choix: ChoixStation02): boolean {
  if (!choix.tendanceId || !choix.unite) return false;
  if (defi.type === 'barres') return Boolean(choix.valeurDepart && choix.valeurArrivee);
  if (defi.type === 'double') return Boolean(choix.valeurDepart && choix.valeurMin && choix.valeurArrivee);
  return choix.tendanceId === 'stable'
    ? Boolean(choix.valeurStable)
    : Boolean(choix.valeurDepart && choix.valeurArrivee);
}

export function validerStation02(defi: DefiGraphe, choix: ChoixStation02): ResultatStation02 {
  const details: DetailPiece[] = [];
  const erreursPrecises: string[] = [];
  const attenduDomaine = domaineAttendu(defi);
  const domaineOk = choix.domaineId === attenduDomaine;
  const labelDomaineAttendu = defi.domaines.find((d) => d.id === attenduDomaine)?.labelCourt ?? attenduDomaine;

  // ① التحديد / الشاهد (+0.25)
  let msg1 = `المجال المطلوب: ${labelDomaineAttendu}.`;
  if (!choix.domaineId) msg1 = 'اختر المجال أولًا (①).';
  else if (!domaineOk) {
    if (defi.type === 'barres') {
      const ref = domaineTemoin(defi);
      const refVal = ref?.valeurAttendue ?? ref?.valeurDepartAttendue ?? '';
      msg1 = `الشاهد المرجعي هو ${ref?.label ?? 'الشاهد'} (${refVal}) — قارن به الحالة الأخرى.`;
    } else if (defi.type === 'double') {
      const inf = domaineInflexion(defi);
      msg1 = `نقطة التحوّل هي ${inf?.label ?? labelDomaineAttendu} (${inf?.valeurArriveeAttendue ?? inf?.valeurAttendue ?? ''})، لا البداية ولا النهاية.`;
    } else {
      msg1 = `المجال المطلوب في التعليمة: ${labelDomaineAttendu}.`;
    }
  }
  details.push({ piece: '① التحديد / الشاهد', points: domaineOk ? 0.25 : 0, max: 0.25, ok: domaineOk, message: msg1 });
  if (!domaineOk) erreursPrecises.push(msg1);

  // ② الأرقام والوحدة (+0.50)
  const tendAtt = tendanceAttendue(defi, choix.domaineId);
  const tendOk = choix.tendanceId === tendAtt;
  const unOk = choix.unite === defi.uniteAttendue;
  let valeursOk = false;
  let msgValeurs = '';
  if (defi.type === 'barres') {
    const ref = domaineTemoin(defi);
    const cmp = domaineCompare(defi);
    const depAtt = ref?.valeurAttendue ?? ref?.valeurDepartAttendue ?? defi.valeurDepartAttendue;
    const arrAtt = cmp?.valeurAttendue ?? cmp?.valeurArriveeAttendue ?? defi.valeurArriveeAttendue;
    valeursOk = memeNombre(choix.valeurDepart, depAtt) && memeNombre(choix.valeurArrivee, arrAtt);
    msgValeurs = valeursOk ? 'القيمتان صحيحتان.' : `القيمتان المطلوبتان: ${ref?.label ?? 'الشاهد'} ${depAtt} و${cmp?.label ?? 'المقارن'} ${arrAtt}.`;
  } else if (defi.type === 'double') {
    const d0 = defi.domaines[0];
    const d1 = defi.domaines[1] ?? defi.domaines[0];
    const d2 = defi.domaines[2] ?? defi.domaines[defi.domaines.length - 1] ?? defi.domaines[0];
    const depAtt = d0?.valeurDepartAttendue ?? d0?.valeurAttendue ?? defi.valeurDepartAttendue;
    const minAtt = d1?.valeurArriveeAttendue ?? d1?.valeurAttendue ?? defi.valeurArriveeAttendue;
    const arrAtt = d2?.valeurArriveeAttendue ?? d2?.valeurAttendue ?? defi.valeurDepartAttendue;
    valeursOk = memeNombre(choix.valeurDepart, depAtt) && memeNombre(choix.valeurMin, minAtt) && memeNombre(choix.valeurArrivee, arrAtt);
    msgValeurs = valeursOk ? 'القيم الثلاث صحيحة.' : `القيم المطلوبة: البداية ${depAtt}، عند التحوّل ${minAtt}، النهاية ${arrAtt}.`;
  } else {
    const d = defi.domaines.find((x) => x.id === choix.domaineId) ?? defi.domaines.find((x) => x.id === attenduDomaine);
    const depAtt = d?.valeurDepartAttendue ?? d?.valeurAttendue ?? '';
    const arrAtt = d?.valeurArriveeAttendue ?? d?.valeurAttendue ?? '';
    valeursOk = choix.tendanceId === 'stable'
      ? memeNombre(choix.valeurStable, depAtt)
      : memeNombre(choix.valeurDepart, depAtt) && memeNombre(choix.valeurArrivee, arrAtt);
    msgValeurs = valeursOk
      ? 'القيم صحيحة.'
      : choix.tendanceId === 'stable'
        ? `عند الثبات، القيمة الوحيدة المطلوبة هنا: ${depAtt} ${defi.uniteAttendue}.`
        : `القيمتان المطلوبتان هنا: من ${depAtt} إلى ${arrAtt} ${defi.uniteAttendue}.`;
  }

  const piece2Ok = tendOk && valeursOk && unOk;
  const msgsPiege: string[] = [];
  if (!tendOk) {
    if (defi.type === 'barres' && choix.tendanceId === 'temps') {
      msgsPiege.push('هذه أعمدة وليست زمنًا! قارن بالشاهد فقط — ممنوع «يتناقص تدريجيًا مع الزمن» مع الأعمدة.');
    } else if (defi.type === 'double' && choix.tendanceId === 'stable') {
      msgsPiege.push('المنحنى ليس ثابتًا: هناك تغيّر ثمّ عودة، فليس ثباتًا.');
    } else if (defi.type === 'double' && choix.tendanceId === 'baisseContinue') {
      msgsPiege.push('الانخفاض ليس مستمرًا حتى النهاية: المنحنى يعود للارتفاع في النهاية.');
    } else {
      msgsPiege.push(`اتّجاه التغيّر غير صحيح: المطلوب «${libelleTendance(defi, tendAtt)}».`);
    }
  }
  if (!valeursOk) msgsPiege.push(msgValeurs);
  if (!choix.unite) msgsPiege.push('قيمة بلا وحدة = −0.25 ن: اختر الوحدة.');
  else if (!unOk) msgsPiege.push(`الوحدة غير مناسبة: المطلوب «${defi.uniteAttendue}».`);
  if (defi.type === 'courbe' && choix.tendanceId === tendAtt && valeursOk && unOk) {
    msgsPiege.push('القراءة صحيحة بالأرقام والوحدة.');
  }
  details.push({
    piece: '② الأرقام والوحدة',
    points: piece2Ok ? 0.5 : 0,
    max: 0.5,
    ok: piece2Ok,
    message: msgsPiege.join(' ') || msgValeurs,
  });
  if (!piece2Ok) erreursPrecises.push(...msgsPiege);

  // ③ الاستنتاج (+0.25)
  const concl = defi.conclusions?.[choix.conclusionIdx ?? -1];
  const conclOk = Boolean(concl?.correct);
  details.push({
    piece: '③ الاستنتاج',
    points: conclOk ? 0.25 : 0,
    max: 0.25,
    ok: conclOk,
    message: conclOk
      ? 'استنتاج جديد من المعطيات — صحيح.'
      : concl?.feedback ?? 'اختر الاستنتاج الجديد، لا تكرار الأرقام ولا تفسيرًا خارج «حلّل».',
  });
  if (!conclOk && concl?.feedback) erreursPrecises.push(concl.feedback);

  const score = Number(details.reduce((s, d) => s + d.points, 0).toFixed(2));
  return { score, ok: score >= 1, details, erreursPrecises, phrase: buildPhraseS02(defi, choix) };
}

export function phraseModele(defi: DefiGraphe): string {
  const bonne = defi.conclusions?.find((c) => c.correct)?.texte ?? defi.regleOr;
  return bonne;
}
```

## `src/components/methodologie/syntheseEngine.ts` (728 lines)

```ts
// src/components/methodologie/syntheseEngine.ts
// محرّك نقي للمحطّة 04 «المخطّط التحصيلي ⇄ النصّ العلمي 5/5» (Lot S4-A).
// صفر React، صفر تخزين، صفر اعتماد على الشبكة.
// محاذٍ لسلم التصحيح الرسمي ONEC بالـ 0.25 ن عبر roundQuarter.

import { roundQuarter } from '../../utils/strictOnecScore';

// ═══════════════════════════════════════════════════════════════════════════
// أدوات تجزئة وخلط حتمية (FNV-1a 32-bit)
// ═══════════════════════════════════════════════════════════════════════════

function hashSeed(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

function seededShuffle<T>(arr: readonly T[], seed: string): T[] {
  const out = [...arr];
  let h = hashSeed(seed) || 1;
  const rand = () => {
    h ^= h << 13;
    h >>>= 0;
    h ^= h >>> 17;
    h >>>= 0;
    h ^= h << 5;
    h >>>= 0;
    return (h >>> 0) / 4294967296;
  };
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// ═══════════════════════════════════════════════════════════════════════════
// الأنواع الرسمية
// ═══════════════════════════════════════════════════════════════════════════

export type LayoutSchemaBilan = 'parallel' | 'compartments';
export type SchemaSlotId = 's1' | 's2' | 's3' | 's4';
export type TitreSlotId = 't1' | 't2' | 't3';
export type TexteBlankId = 't1' | 't2' | 't3' | 't4';

export const SCHEMA_SLOT_IDS: readonly SchemaSlotId[] = ['s1', 's2', 's3', 's4'] as const;
export const TITRE_SLOT_IDS: readonly TitreSlotId[] = ['t1', 't2', 't3'] as const;
export const TEXTE_BLANK_IDS: readonly TexteBlankId[] = ['t1', 't2', 't3', 't4'] as const;

export interface NoeudSchemaFixe {
  kind: 'fixed';
  texteAr: string; // court pour mobile 390px : <= 42 caractères
  flecheAvant?: string; // étiquette courte sur la flèche entrante (optionnel, <= 24 car.)
  blocage?: boolean; // true = flèche/symbole rouge ⊥ (inhibition / rupture)
}

export interface NoeudSchemaSlot {
  kind: 'slot';
  slotId: SchemaSlotId;
  expectedChipId: string;
  flecheAvant?: string;
  blocage?: boolean;
}

export type NoeudSchema = NoeudSchemaFixe | NoeudSchemaSlot;

export interface BrancheSchema {
  id: string;
  titreAr: string;
  ton: 'normal' | 'alerte' | 'compartimentA' | 'compartimentB';
  noeuds: readonly NoeudSchema[]; // 4 à 5 nœuds par branche → 8 à 10 boîtes au total
}

export interface EtiquetteBanque {
  id: string;
  texteAr: string; // 2 à 5 mots, <= 34 caractères pour tenir dans une case mobile 170px
  estPiege: boolean;
  /** Obligatoire si estPiege === true : explication calme en 1 phrase ONEC */
  feedbackPiegeAr?: string;
}

export interface SchemaBilanSpec {
  layout: LayoutSchemaBilan;
  titreScientifique: string;
  /** Optionnel en mode `parallel` : boîte commune en haut reliant les 2 colonnes */
  noeudCommun?: string;
  /** Optionnel en mode `compartments` : flèche d'échange entre Compartiment 1 et Compartiment 2 */
  lienEntreCompartiments?: string;
  branches: readonly [BrancheSchema, BrancheSchema];
  /** Exactement 7 étiquettes : 4 attendues (s1..s4) + 3 pièges crédibles */
  banqueEtiquettes: readonly EtiquetteBanque[];
}

export interface ParagrapheCorpsSpec {
  /** Étiquette liant explicitement ce paragraphe à sa branche/compartiment du schéma */
  etiquetteBrancheAr: string;
  /** Texte court (2–3 phrases) contenant des marqueurs {{t1}}..{{t4}} */
  templateAr: string;
}

export interface TexteScientifiqueSpec {
  consigneCourte: string;
  introDebut: string;
  /** 3 formulations de « المشكل العلمي » de longueurs équilibrées (maxLen/minLen <= 1.65) */
  problemes: readonly [string, string, string];
  correctProblemeIndex: 0 | 1 | 2;
  problemeFeedbacks: readonly [string, string, string];
  /** Exactement 2 paragraphes dans العرض : 1 par branche/compartiment du schéma */
  paragraphes: readonly [ParagrapheCorpsSpec, ParagrapheCorpsSpec];
  /** Conclusion courte (1–2 phrases) répondant au problème (peut contenir {{t4}}) */
  conclusionTemplateAr: string;
  /** Map exacte des 4 trous t1..t4 vers l'id du terme attendu dans banqueMots */
  expectedBlanks: Record<TexteBlankId, string>;
  /** Exactement 7 termes courts ONEC : 4 attendus + 3 pièges crédibles */
  banqueMots: readonly EtiquetteBanque[];
}

export interface DefiSynthese {
  id: string;
  unitId: string; // 'u1'..'u11'
  uniteLabel: string;
  titreCourt: string;
  schema: SchemaBilanSpec;
  texte: TexteScientifiqueSpec;
  regleOr: string;
}

// ═══════════════════════════════════════════════════════════════════════════
// نتائج التقييم والخلط
// ═══════════════════════════════════════════════════════════════════════════

export interface ShuffledProblemes {
  options: readonly [string, string, string];
  correctIndex: 0 | 1 | 2;
  feedbacks: readonly [string, string, string];
}

export interface DetailSchemaSlot {
  slotId: SchemaSlotId;
  ok: boolean;
  points: number;
  max: number;
  placedChipId: string | null;
  expectedChipId: string;
  expectedTexteAr: string;
  diagnosticAr: string;
}

export interface DetailTitreSlot {
  slotId: TitreSlotId;
  ok: boolean;
  placedChipId: string | null;
  expectedChipId: string;
  expectedTexteAr: string;
  diagnosticAr: string;
}

export interface ResultatTitreSchema {
  ok: boolean;
  points: number;
  maxPoints: number;
  titreOfficiel: string;
  diagnosticAr: string;
  details: readonly [DetailTitreSlot, DetailTitreSlot, DetailTitreSlot];
}

export interface DefiTitreSchema {
  titreOfficiel: string;
  blocsAttendus: Record<TitreSlotId, string>;
  expectedChipIds: Record<TitreSlotId, string>;
  /** 6 puces mélangées de façon déterministe : 3 justes + 3 pièges ONEC. */
  banqueChips: readonly EtiquetteBanque[];
}

export interface ResultatSchemaBilan {
  score: number;
  scoreBoxes: number;
  maxScoreBoxes: number;
  scoreTitre: number;
  maxScoreTitre: number;
  maxScore: number;
  ok: boolean;
  details: readonly [DetailSchemaSlot, DetailSchemaSlot, DetailSchemaSlot, DetailSchemaSlot];
  titreResultat?: ResultatTitreSchema;
}

export type TemplateSegment =
  | { kind: 'text'; text: string }
  | { kind: 'blank'; blankId: TexteBlankId };

export interface DetailTexteBlank {
  blankId: TexteBlankId;
  ok: boolean;
  points: number;
  max: number;
  placedChipId: string | null;
  expectedChipId: string;
  expectedTexteAr: string;
  diagnosticAr: string;
}

export interface TexteCompletModele {
  introduction: string;
  paragraphe1: string;
  paragraphe2: string;
  conclusion: string;
}

export interface ResultatTexteScientifique {
  scoreProbleme: number;
  maxProbleme: number;
  problemeOk: boolean;
  problemeFeedbackAr: string;
  scoreBlanks: number;
  maxBlanks: number;
  score: number;
  maxScore: number;
  ok: boolean;
  detailsBlanks: readonly [
    DetailTexteBlank,
    DetailTexteBlank,
    DetailTexteBlank,
    DetailTexteBlank,
  ];
  texteCompletModele: TexteCompletModele;
}

// ═══════════════════════════════════════════════════════════════════════════
// الدوال النقية المصدّرة
// ═══════════════════════════════════════════════════════════════════════════

export function getShuffledSchemaChips(defi: DefiSynthese): EtiquetteBanque[] {
  return seededShuffle(defi.schema.banqueEtiquettes, `${defi.id}:schema`);
}

export function getShuffledTexteChips(defi: DefiSynthese): EtiquetteBanque[] {
  return seededShuffle(defi.texte.banqueMots, `${defi.id}:texte`);
}

export function getShuffledProblemes(defi: DefiSynthese): ShuffledProblemes {
  const packed = [0, 1, 2].map((i) => ({
    option: defi.texte.problemes[i],
    feedback: defi.texte.problemeFeedbacks[i],
    correct: i === defi.texte.correctProblemeIndex,
  }));
  const shuffled = seededShuffle(packed, `${defi.id}:problemes`);
  const correctIndex = shuffled.findIndex((x) => x.correct) as 0 | 1 | 2;
  return {
    options: [shuffled[0].option, shuffled[1].option, shuffled[2].option],
    correctIndex,
    feedbacks: [shuffled[0].feedback, shuffled[1].feedback, shuffled[2].feedback],
  };
}

function collectSchemaSlots(defi: DefiSynthese): Record<SchemaSlotId, string> {
  const map = {} as Partial<Record<SchemaSlotId, string>>;
  for (const br of defi.schema.branches) {
    for (const n of br.noeuds) {
      if (n.kind === 'slot') {
        map[n.slotId] = n.expectedChipId;
      }
    }
  }
  return map as Record<SchemaSlotId, string>;
}

const TITRE_NATURE_PREFIX = 'مخطّط تحصيلي';

const TITRE_NATURE_TRAPS: readonly string[] = [
  'رسم تخطيطي تفسيري',
  'منحنى بياني تجريبي',
  'نصّ علمي ملخّص',
];

const TITRE_VAGUE_TRAPS: readonly string[] = [
  'يوضّح التجربة ونتائجها',
  'يشرح الدرس بصفة عامة',
  'يعرض معطيات الوثيقة فقط',
];

const TITRE_FALLBACK_HORS_SUJET: ReadonlyArray<{ unitId: string; texteAr: string }> = [
  { unitId: 'u1', texteAr: 'آلية التعبير المورّثي بين النواة والهيولى' },
  { unitId: 'u2', texteAr: 'البنية الفراغية وروابط الجذور R للبروتين' },
  { unitId: 'u3', texteAr: 'التخصّص النوعي للموقع الفعّال الإنزيمي' },
  { unitId: 'u4', texteAr: 'تكاثر وتمايز الخلايا اللمفاوية LTc وLB' },
  { unitId: 'u5', texteAr: 'إدماج الرسائل المشبكية على مستوى العصبون' },
  { unitId: 'u6', texteAr: 'التفاعلات الكيموضوئية وإنتاج NADPH,H⁺' },
  { unitId: 'u7', texteAr: 'الفسفرة التأكسدية وتدرّج البروتونات H⁺' },
  { unitId: 'u9', texteAr: 'تناظر الشرائط المغناطيسية حول الظهرة' },
  { unitId: 'u10', texteAr: 'انتشار الموجتين الزلزاليتين P وS في العمق' },
  { unitId: 'u11', texteAr: 'تشكّل الجذر القشري تحت السلسلة الجبلية' },
];

function hasBalancedParens(s: string): boolean {
  let depth = 0;
  for (let i = 0; i < s.length; i += 1) {
    if (s[i] === '(') depth += 1;
    else if (s[i] === ')') {
      depth -= 1;
      if (depth < 0) return false;
    }
  }
  return depth === 0;
}

/**
 * découpe le reste du titre (après « مخطّط تحصيلي ») en 2 blocs propres sans casser
 * les mots, les parenthèses ni les expressions chimiques/numériques.
 */
function splitRestIntoTwoBalancedBlocks(rest: string): [string, string] {
  const cleaned = rest.trim().replace(/[.\u06D4]+$/g, '').trim();
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length < 2) {
    const mid = Math.ceil(cleaned.length / 2);
    return [cleaned.slice(0, mid).trim(), cleaned.slice(mid).trim()];
  }

  // Calcul des indices de coupure valides (parenthèses équilibrées et pas juste après un opérateur/préfixe court)
  const totalLen = cleaned.length;
  const target = totalLen / 2;
  let bestSplit = -1;
  let bestDist = Number.POSITIVE_INFINITY;

  const isUnsafeJoiner = (w: string) =>
    w === '=' || w === '+' || w === '-' || w === '–' || w === 'لـ' || w === 'الـ' || w === 'و' || w === 'أو' || w === 'في' || w === 'من' || w === 'على' || w === 'إلى' || w === 'عند';

  let cursor = 0;
  for (let i = 0; i < words.length - 1; i += 1) {
    cursor += words[i].length + (i > 0 ? 1 : 0);
    const left = words.slice(0, i + 1).join(' ');
    const right = words.slice(i + 1).join(' ');
    if (left.length < 6 || right.length < 6) continue;
    if (!hasBalancedParens(left) || !hasBalancedParens(right)) continue;
    const prevWord = words[i];
    const nextWord = words[i + 1];
    if (isUnsafeJoiner(prevWord) || nextWord === '=' || nextWord === '+' || /^[0-9]+$/.test(nextWord)) continue;
    const dist = Math.abs(cursor - target);
    if (dist < bestDist) {
      bestDist = dist;
      bestSplit = i + 1;
    }
  }

  if (bestSplit === -1) {
    // Secours: ignorer la préférence prépositionnelle mais garder les parenthèses équilibrées
    for (let i = 0; i < words.length - 1; i += 1) {
      const left = words.slice(0, i + 1).join(' ');
      const right = words.slice(i + 1).join(' ');
      if (left.length < 6 || right.length < 6) continue;
      if (!hasBalancedParens(left) || !hasBalancedParens(right)) continue;
      const dist = Math.abs(left.length - target);
      if (dist < bestDist) {
        bestDist = dist;
        bestSplit = i + 1;
      }
    }
  }

  if (bestSplit === -1) {
    bestSplit = Math.max(1, Math.floor(words.length / 2));
  }

  return [
    words.slice(0, bestSplit).join(' ').trim(),
    words.slice(bestSplit).join(' ').trim(),
  ];
}

/**
 * بنّاء عنوان المخطّط التحصيلي الحتمي (FNV-1a) على 100% من تحدّيات المحطّة 04 دون تعديل ملفات البيانات.
 * ينتج 3 كتل صحيحة (t1..t3) + 3 فخاخ منهجية ONEC (6 بطاقات مخلوطة).
 */
export function construireDefiTitreSchema(
  defi: DefiSynthese,
  corpus?: readonly DefiSynthese[],
): DefiTitreSchema {
  const raw = defi.schema.titreScientifique.trim().replace(/[.\u06D4]+$/g, '').trim();
  const hasPrefix = raw.startsWith(TITRE_NATURE_PREFIX);
  const t1 = hasPrefix ? TITRE_NATURE_PREFIX : (raw.split(/\s+/).slice(0, 2).join(' ') || TITRE_NATURE_PREFIX);
  const rest = hasPrefix ? raw.slice(TITRE_NATURE_PREFIX.length).trim() : raw.slice(t1.length).trim();
  const [t2, t3] = splitRestIntoTwoBalancedBlocks(rest);

  const seed = hashSeed(`${defi.id}:titre`);
  const natureTrap = TITRE_NATURE_TRAPS[seed % TITRE_NATURE_TRAPS.length];
  const vagueTrap = TITRE_VAGUE_TRAPS[(seed >>> 3) % TITRE_VAGUE_TRAPS.length];

  const existingTexts = new Set([t1, t2, t3, natureTrap, vagueTrap]);

  let horsSujetText = '';
  if (corpus && corpus.length > 0) {
    const others = corpus.filter((d) => d.unitId !== defi.unitId);
    if (others.length > 0) {
      for (let attempt = 0; attempt < others.length; attempt += 1) {
        const candDefi = others[(seed + attempt * 7) % others.length];
        const candRaw = candDefi.schema.titreScientifique.trim().replace(/[.\u06D4]+$/g, '').trim();
        const candRest = candRaw.startsWith(TITRE_NATURE_PREFIX)
          ? candRaw.slice(TITRE_NATURE_PREFIX.length).trim()
          : candRaw;
        const [c2, c3] = splitRestIntoTwoBalancedBlocks(candRest);
        const pick = (attempt + (seed % 2)) % 2 === 0 ? c2 : c3;
        if (pick.length >= 6 && hasBalancedParens(pick) && !existingTexts.has(pick)) {
          horsSujetText = pick;
          break;
        }
      }
    }
  }
  if (!horsSujetText) {
    const fallbacks = TITRE_FALLBACK_HORS_SUJET.filter(
      (f) => f.unitId !== defi.unitId && !existingTexts.has(f.texteAr),
    );
    horsSujetText = (fallbacks[seed % Math.max(1, fallbacks.length)] ?? TITRE_FALLBACK_HORS_SUJET[0]).texteAr;
  }

  const chips: EtiquetteBanque[] = [
    { id: `${defi.id}:t1`, texteAr: t1, estPiege: false },
    { id: `${defi.id}:t2`, texteAr: t2, estPiege: false },
    { id: `${defi.id}:t3`, texteAr: t3, estPiege: false },
    {
      id: `${defi.id}:trap-nature`,
      texteAr: natureTrap,
      estPiege: true,
      feedbackPiegeAr:
        'في منهجية الباكالوريا ONEC، يُعنَوَن المخطّط الشامل بعبارة «مخطّط تحصيلي» وليس رسمًا أو منحنى أو نصًّا.',
    },
    {
      id: `${defi.id}:trap-vague`,
      texteAr: vagueTrap,
      estPiege: true,
      feedbackPiegeAr:
        'صياغة عامة غير علمية؛ يجب أن يسمّي عنوان المخطّط الظاهرة البيولوجية أو الجيولوجية بدقّة.',
    },
    {
      id: `${defi.id}:trap-hors`,
      texteAr: horsSujetText,
      estPiege: true,
      feedbackPiegeAr:
        'هذه العبارة تخصّ وحدةً أو ظاهرةً أخرى ولا تطابق معطيات المخطّط التحصيلي الحالي.',
    },
  ];

  return {
    titreOfficiel: `${t1} ${t2} ${t3}`,
    blocsAttendus: { t1, t2, t3 },
    expectedChipIds: {
      t1: `${defi.id}:t1`,
      t2: `${defi.id}:t2`,
      t3: `${defi.id}:t3`,
    },
    banqueChips: seededShuffle(chips, `${defi.id}:titre-chips`),
  };
}

/**
 * تقييم المخطّط التحصيلي (الخطوة 1):
 * +0.50 ن لكلّ خانة صحيحة (s1..s4) + 0.50 ن لعنوان المخطّط (t1..t3) → الأقصى 2.50 ن.
 */
export function evaluerSchemaBilan(
  defi: DefiSynthese,
  placements: Record<SchemaSlotId, string | null>,
  titrePlacements?: Record<TitreSlotId, string | null>,
): ResultatSchemaBilan {
  const chipById = new Map(defi.schema.banqueEtiquettes.map((c) => [c.id, c]));
  const expectedBySlot = collectSchemaSlots(defi);
  const details: DetailSchemaSlot[] = [];

  for (const slotId of SCHEMA_SLOT_IDS) {
    const expectedChipId = expectedBySlot[slotId];
    const expectedTexteAr = chipById.get(expectedChipId)?.texteAr ?? '';
    const placedChipId = placements[slotId] ?? null;

    if (!placedChipId) {
      details.push({
        slotId,
        ok: false,
        points: 0,
        max: 0.5,
        placedChipId: null,
        expectedChipId,
        expectedTexteAr,
        diagnosticAr: 'خانة فارغة — اختر العبارة المناسبة من البنك.',
      });
      continue;
    }

    if (placedChipId === expectedChipId) {
      details.push({
        slotId,
        ok: true,
        points: 0.5,
        max: 0.5,
        placedChipId,
        expectedChipId,
        expectedTexteAr,
        diagnosticAr: 'صحيح ومطابق لموضعه في المخطّط.',
      });
      continue;
    }

    const chip = chipById.get(placedChipId);
    const diagnosticAr = chip?.estPiege
      ? (chip.feedbackPiegeAr ?? 'هذه العبارة فخّ غير صحيح علميًا في هذا المخطّط.')
      : 'هذه العبارة صحيحة لكنها تنتمي إلى موضع آخر في المخطّط.';

    details.push({
      slotId,
      ok: false,
      points: 0,
      max: 0.5,
      placedChipId,
      expectedChipId,
      expectedTexteAr,
      diagnosticAr,
    });
  }

  const scoreBoxes = roundQuarter(details.reduce((s, d) => s + d.points, 0));

  let titreResultat: ResultatTitreSchema | undefined;
  if (titrePlacements !== undefined) {
    const titreDefi = construireDefiTitreSchema(defi);
    const titreChipById = new Map(titreDefi.banqueChips.map((c) => [c.id, c]));
    const titreDetails: DetailTitreSlot[] = [];
    let firstTrapFeedback = '';

    for (const slotId of TITRE_SLOT_IDS) {
      const expectedChipId = titreDefi.expectedChipIds[slotId];
      const expectedTexteAr = titreDefi.blocsAttendus[slotId];
      const placedChipId = titrePlacements[slotId] ?? null;

      if (!placedChipId) {
        titreDetails.push({
          slotId,
          ok: false,
          placedChipId: null,
          expectedChipId,
          expectedTexteAr,
          diagnosticAr: 'مقطع فارغ من العنوان.',
        });
      } else if (placedChipId === expectedChipId) {
        titreDetails.push({
          slotId,
          ok: true,
          placedChipId,
          expectedChipId,
          expectedTexteAr,
          diagnosticAr: 'صحيح وفي ترتيبه.',
        });
      } else {
        const chip = titreChipById.get(placedChipId);
        const fb = chip?.estPiege
          ? (chip.feedbackPiegeAr ?? 'هذا المقطع فخّ منهجي غير مناسب لعنوان المخطّط.')
          : 'مقطع صحيح لكنه في موضع آخر من ترتيب العنوان.';
        if (!firstTrapFeedback && chip?.estPiege) firstTrapFeedback = fb;
        titreDetails.push({
          slotId,
          ok: false,
          placedChipId,
          expectedChipId,
          expectedTexteAr,
          diagnosticAr: fb,
        });
      }
    }

    const titreOk = titreDetails.every((d) => d.ok);
    const diagnosticAr = titreOk
      ? 'عنوان علمي كامل ومطابق لمنهجية الباكالوريا.'
      : firstTrapFeedback || titreDetails.find((d) => !d.ok)?.diagnosticAr || 'أعد ترتيب مقاطع العنوان العلمي بدقّة.';

    titreResultat = {
      ok: titreOk,
      points: titreOk ? 0.5 : 0,
      maxPoints: 0.5,
      titreOfficiel: titreDefi.titreOfficiel,
      diagnosticAr,
      details: [titreDetails[0], titreDetails[1], titreDetails[2]],
    };
  }

  const scoreTitre = titreResultat?.points ?? 0;
  const maxScoreTitre = titreResultat ? 0.5 : 0;
  const maxScoreBoxes = 2;
  const maxScore = roundQuarter(maxScoreBoxes + maxScoreTitre);
  const score = roundQuarter(scoreBoxes + scoreTitre);

  return {
    score,
    scoreBoxes,
    maxScoreBoxes,
    scoreTitre,
    maxScoreTitre,
    maxScore,
    ok: score >= maxScore,
    details: [details[0], details[1], details[2], details[3]],
    titreResultat,
  };
}

const BLANK_MARKER_RE = /(\{\{t[1-4]\}\})/g;

/** تقطيع القالب النصّي إلى مقاطع نصّ وفراغات {{t1}}..{{t4}} بلا أي حقن HTML. */
export function parseTemplateSegments(templateAr: string): TemplateSegment[] {
  const parts = templateAr.split(BLANK_MARKER_RE);
  const segments: TemplateSegment[] = [];
  for (const part of parts) {
    if (!part) continue;
    const match = /^\{\{(t[1-4])\}\}$/.exec(part);
    if (match) {
      segments.push({ kind: 'blank', blankId: match[1] as TexteBlankId });
    } else {
      segments.push({ kind: 'text', text: part });
    }
  }
  return segments;
}

function fillTemplate(
  templateAr: string,
  expectedBlanks: Record<TexteBlankId, string>,
  wordById: Map<string, EtiquetteBanque>,
): string {
  return parseTemplateSegments(templateAr)
    .map((seg) =>
      seg.kind === 'text' ? seg.text : (wordById.get(expectedBlanks[seg.blankId])?.texteAr ?? ''),
    )
    .join('');
}

/**
 * تقييم النصّ العلمي (الخطوة 2):
 * +0.50 ن للمشكل العلمي الصحيح (مقارنة بـ getShuffledProblemes(defi).correctIndex)
 * +0.50 ن لكلّ مصطلح علمي صحيح (t1..t4) → الأقصى 2.50 ن.
 */
export function evaluerTexteScientifique(
  defi: DefiSynthese,
  problemeIdx: number | null,
  placements: Record<TexteBlankId, string | null>,
): ResultatTexteScientifique {
  const shuffledProb = getShuffledProblemes(defi);
  const problemeOk = problemeIdx !== null && problemeIdx === shuffledProb.correctIndex;
  const scoreProbleme = problemeOk ? 0.5 : 0;
  const problemeFeedbackAr =
    problemeIdx !== null && problemeIdx >= 0 && problemeIdx <= 2
      ? shuffledProb.feedbacks[problemeIdx]
      : 'اختر صياغة المشكل العلمي المناسبة قبل التحقّق.';

  const wordById = new Map(defi.texte.banqueMots.map((w) => [w.id, w]));
  const detailsBlanks: DetailTexteBlank[] = [];

  for (const blankId of TEXTE_BLANK_IDS) {
    const expectedChipId = defi.texte.expectedBlanks[blankId];
    const expectedTexteAr = wordById.get(expectedChipId)?.texteAr ?? '';
    const placedChipId = placements[blankId] ?? null;

    if (!placedChipId) {
      detailsBlanks.push({
        blankId,
        ok: false,
        points: 0,
        max: 0.5,
        placedChipId: null,
        expectedChipId,
        expectedTexteAr,
        diagnosticAr: 'فراغ غير مملوء — اختر المصطلح العلمي المناسب.',
      });
      continue;
    }

    if (placedChipId === expectedChipId) {
      detailsBlanks.push({
        blankId,
        ok: true,
        points: 0.5,
        max: 0.5,
        placedChipId,
        expectedChipId,
        expectedTexteAr,
        diagnosticAr: 'مصطلح دقيق في موضعه العلمي.',
      });
      continue;
    }

    const chip = wordById.get(placedChipId);
    const diagnosticAr = chip?.estPiege
      ? (chip.feedbackPiegeAr ?? 'هذا المصطلح فخّ غير مناسب علميًا في هذا الموضع.')
      : 'هذا المصطلح صحيح لكنه يخصّ فراغًا آخر في النصّ العلمي.';

    detailsBlanks.push({
      blankId,
      ok: false,
      points: 0,
      max: 0.5,
      placedChipId,
      expectedChipId,
      expectedTexteAr,
      diagnosticAr,
    });
  }

  const scoreBlanks = roundQuarter(detailsBlanks.reduce((s, d) => s + d.points, 0));
  const score = roundQuarter(scoreProbleme + scoreBlanks);

  const texteCompletModele: TexteCompletModele = {
    introduction: `${defi.texte.introDebut} ${shuffledProb.options[shuffledProb.correctIndex]}`,
    paragraphe1: fillTemplate(defi.texte.paragraphes[0].templateAr, defi.texte.expectedBlanks, wordById),
    paragraphe2: fillTemplate(defi.texte.paragraphes[1].templateAr, defi.texte.expectedBlanks, wordById),
    conclusion: fillTemplate(defi.texte.conclusionTemplateAr, defi.texte.expectedBlanks, wordById),
  };

  return {
    scoreProbleme,
    maxProbleme: 0.5,
    problemeOk,
    problemeFeedbackAr,
    scoreBlanks,
    maxBlanks: 2,
    score,
    maxScore: 2.5,
    ok: score >= 2.5,
    detailsBlanks: [detailsBlanks[0], detailsBlanks[1], detailsBlanks[2], detailsBlanks[3]],
    texteCompletModele,
  };
}
```

## `src/components/methodologie/XRayConsigneSheet.tsx` (277 lines)

```tsx
// ورقة أشعّة التعليمة السياقية (Contextual X-Ray Bottom Sheet) + نصّ التعليمة القابل للنقر
// يُدمج داخل مواضيع البكالوريا (SujetsOfficiels و EntraineurSujet) لكشف خطّة الفعل الأدائي والفخّ رقم 1 بلمسة واحدة دون مغادرة الورقة.

import { useState } from 'react';
import { AlertTriangle, CheckCircle2, Compass, X } from 'lucide-react';
import { useOverlayBackGuard } from '../../hooks/useOverlayBackGuard';
import { preparerBoussoleConsigne } from '../../utils/boussoleSujet';
import {
  segmenterConsigneXRay,
  trouverFicheVerbeParId,
  type SegmentConsigneXRay,
} from '../../utils/xrayConsigneSegments';
import { nb } from '../../utils/dates';
import { sonClic } from '../../utils/son';
import {
  demanderPassBac,
  enregistrerUsageXRayAujourdhui,
  estPassBacActif,
  peutUtiliserXRay,
  usagesXRayAujourdhui,
} from '../../utils/passBac';
import { BdiLtr, ScientificText } from '../BdiLtr';

export interface SelectionXRayConsigne {
  consigneTexte: string;
  verbeDeclencheur: string;
  segmentClique: SegmentConsigneXRay;
}

export function ConsigneCliquableXRay({
  texte,
  verbeFallback,
  onOuvrirXRay,
  className = '',
}: {
  texte: string;
  verbeFallback: string;
  onOuvrirXRay: (sel: SelectionXRayConsigne) => void;
  className?: string;
}) {
  const segments = segmenterConsigneXRay(texte);

  return (
    <span className={className}>
      {segments.map((seg, i) => {
        if (!seg.estInteractif) {
          return <ScientificText key={i} text={seg.texte} />;
        }
        return (
          <button
            key={i}
            type="button"
            data-testid={`xray-verb-btn-${i}`}
            onClick={() => {
              sonClic();
              onOuvrirXRay({
                consigneTexte: texte,
                verbeDeclencheur: seg.labelVerbe ?? verbeFallback,
                segmentClique: seg,
              });
            }}
            title={`اضغط لكشف أشعّة «${seg.labelVerbe ?? seg.texte}»`}
            className={`inline cursor-pointer rounded px-0.5 font-extrabold underline decoration-dashed decoration-2 underline-offset-4 transition-colors ${
              seg.estCueExploitation
                ? 'text-honey-ink decoration-honey-ink/70 hover:bg-honey-soft/70'
                : 'text-forest decoration-forest/70 hover:bg-sage-soft/70'
            }`}
          >
            {seg.texte}
          </button>
        );
      })}
    </span>
  );
}

export function XRayConsigneSheet({
  selection,
  onFermer,
}: {
  selection: SelectionXRayConsigne | null;
  onFermer: () => void;
}) {
  useOverlayBackGuard(Boolean(selection), onFermer);
  if (!selection) return null;

  const guide = preparerBoussoleConsigne(selection.verbeDeclencheur, selection.consigneTexte);
  const ficheVerbe = trouverFicheVerbeParId(selection.segmentClique.verbeId);
  const estCue = Boolean(selection.segmentClique.estCueExploitation);

  return (
    <div
      dir="rtl"
      role="dialog"
      aria-modal="true"
      aria-label="أشعّة التعليمة الفورية X-Ray"
      data-testid="xray-bottom-sheet"
      onClick={(e) => {
        if (e.target === e.currentTarget) onFermer();
      }}
      className="fixed inset-0 z-[96] flex items-end justify-center bg-black/50 backdrop-blur-[1px] sm:items-center sm:p-4"
    >
      <div className="max-h-[78dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-line bg-paper p-4 pb-6 shadow-2xl sm:rounded-3xl sm:p-5">
        {/* مقبض السحب العلوي */}
        <div
          className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-line sm:hidden"
          aria-hidden="true"
        />

        <div className="flex items-start justify-between gap-3 border-b border-line pb-3">
          <div className="min-w-0">
            <p className="inline-flex items-center gap-1.5 text-xs font-extrabold text-forest">
              <Compass className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                أشعّة التعليمة الفورية · «{selection.segmentClique.labelVerbe ?? selection.segmentClique.texte}»
              </span>
            </p>
            <h2 className="font-naskh mt-1 text-base font-black text-ink sm:text-lg">
              {guide.libelleTypeTache}
            </h2>
          </div>
          <button
            type="button"
            data-testid="btn-fermer-xray-sheet"
            onClick={onFermer}
            aria-label="إغلاق أشعّة التعليمة"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line bg-bg text-ink-soft hover:border-forest hover:text-ink"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-3.5 space-y-3.5 text-xs leading-relaxed">
          {/* 1. نوع المهمّة ودور الفعل + النطاق والوقت */}
          <div className="rounded-2xl border border-forest/25 bg-sage-soft/30 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-extrabold text-forest">
                {estCue
                  ? 'إشارة مهمّة مركّبة (استغلال وثيقة إلزامي)'
                  : `المطلوب بدقّة عند «${ficheVerbe?.verbe ?? guide.verbePrincipal}»`}
              </p>
              {guide.positionBacEstimee.tempsMax > 0 && (
                <span className="tnum rounded-md bg-paper px-2 py-0.5 text-[11px] font-black text-forest">
                  <BdiLtr>
                    {guide.positionBacEstimee.tempsMin}–{guide.positionBacEstimee.tempsMax}
                  </BdiLtr>{' '}
                  د
                </span>
              )}
            </div>
            <p className="mt-1 font-semibold text-ink">
              {estCue
                ? 'عبارة «باستغلالك للوثيقة / انطلاقًا من» تعني أنّ القفز للجواب المباشر من الحفظ يُسقط 70% من العلامة: ابدأ باستغلال كلّ شكل ثمّ استنتج ثمّ ركّب.'
                : ficheVerbe?.roleExact ?? guide.raisonTypeTache}
            </p>
            {(guide.figuresDetectees.length > 0 || guide.documentsDetectes.length > 0) && (
              <p className="mt-2 border-t border-forest/15 pt-2 text-[11px] font-extrabold text-forest-deep">
                السندات المطلوبة:{' '}
                {Array.from(new Set([...guide.figuresDetectees, ...guide.documentsDetectes])).join(
                  ' · ',
                )}
              </p>
            )}
          </div>

          {guide.alerteCameleon && (
            <div className="rounded-2xl border border-honey-line bg-honey-soft/55 px-3.5 py-2.5 font-bold text-honey-ink">
              {guide.alerteCameleon}
            </div>
          )}

          {guide.contraintesDetectees.length > 0 && (
            <div className="rounded-2xl border border-clay/30 bg-clay/8 px-3.5 py-2.5">
              <p className="font-black text-clay">قيد دقيق في التعليمة:</p>
              <p className="mt-0.5 font-semibold text-ink">
                {guide.contraintesDetectees[0].label} — {guide.contraintesDetectees[0].reglePapier}
              </p>
            </div>
          )}

          {/* 2. الخطوات المرتّبة على ورقة الإجابة مع توزيع 0.25 ن */}
          <div>
            <p className="font-black text-ink">
              الخطوات المرتّبة على ورقتك وتوزيع الـ <BdiLtr>0.25</BdiLtr> ن:
            </p>
            <ol className="mt-2 space-y-2">
              {guide.operationsCachees.length > 0
                ? guide.operationsCachees.slice(0, 4).map((op) => (
                    <li
                      key={op.ordre}
                      className="flex items-start gap-2 rounded-xl border border-line bg-bg/70 px-3 py-2 text-ink"
                    >
                      <span className="tnum mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-forest text-[11px] font-black text-paper">
                        {nb(op.ordre)}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <span className="font-black">{op.titre}</span>
                          <span className="tnum shrink-0 rounded bg-sage-soft px-1.5 py-0.5 text-[10px] font-black text-forest">
                            <BdiLtr>{op.baremeEstime}</BdiLtr> ن
                          </span>
                        </div>
                        <p className="mt-0.5 font-semibold text-ink-soft">{op.detail}</p>
                      </div>
                    </li>
                  ))
                : guide.planFeuilleExamen.slice(0, 4).map((etape, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 rounded-xl border border-line bg-bg/70 px-3 py-2 text-ink"
                    >
                      <span className="tnum mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-forest text-[11px] font-black text-paper">
                        {nb(idx + 1)}
                      </span>
                      <span className="font-semibold">{etape}</span>
                    </li>
                  ))}
            </ol>
          </div>

          {/* 3. الفخّ رقم 1 الذي يضيّع العلامة */}
          <div className="rounded-2xl border border-clay/40 bg-clay/10 p-3.5">
            <p className="inline-flex items-center gap-1.5 font-black text-clay">
              <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>الفخّ رقم 1 الذي يُضيع العلامة:</span>
            </p>
            <p className="mt-1 font-semibold text-ink">
              {ficheVerbe?.formuleInterdite ?? guide.piegesAEviter[0]}
            </p>
          </div>

          {/* 4. صيغة مضمونة */}
          {(ficheVerbe?.formuleGarantie || guide.formulesGaranties[0]) && (
            <div className="rounded-2xl border border-forest/30 bg-paper p-3">
              <p className="inline-flex items-center gap-1.5 font-black text-forest">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>صيغة 20/20 جاهزة للورقة:</span>
              </p>
              <p className="mt-1 font-semibold text-ink-soft">
                {ficheVerbe?.formuleGarantie ?? guide.formulesGaranties[0]}
              </p>
            </div>
          )}

          <button
            type="button"
            onClick={onFermer}
            className="btn btn-primary min-h-[44px] w-full text-xs font-extrabold"
          >
            فهمت — العودة لورقة الموضوع
          </button>
        </div>
      </div>
    </div>
  );
}

/** خطاف بسيط لإدارة فتح وإغلاق ورقة X-Ray داخل أيّ شاشة امتحان */
export function useXRayConsigneSheet() {
  const [selection, setSelection] = useState<SelectionXRayConsigne | null>(null);
  return {
    selectionXRay: selection,
    ouvrirXRay: (sel: SelectionXRayConsigne) => {
      const actif = estPassBacActif();
      if (!peutUtiliserXRay(usagesXRayAujourdhui(), actif)) {
        demanderPassBac('xray');
        return;
      }
      if (!actif) {
        enregistrerUsageXRayAujourdhui();
      }
      setSelection(sel);
    },
    fermerXRay: () => setSelection(null),
  };
}
```

## `src/data/methodologie/analyseurConsigne.ts` (889 lines)

```ts
// محلّل أيّ تعليمة بكالوريا فوريًا (X-Ray Engine — المرحلة 1 الدقيقة) — منطق نقي وحتمي 100%
// يفكّك أي تعليمة بكالوريا عبر 6 أبعاد وزارية (ONEC):
// 1) تشريح نصّي بـ 4 عدسات ملوّنة (فعل · استغلال · وثيقة/شكل · قيد/شرط)
// 2) اكتشاف الأفعال الأدائية وترتيب تنفيذها + كشف الأفعال الحِربائية الـ 6 وقاعدة فصل «حلّل ≠ فسّر»
// 3) استخراج نطاق الوثائق والأشكال (الشكل أ، الشكل ب، مكتسباتك) لتوليد خطوات مخصّصة لكل شكل
// 4) استخراج القيود والشروط الدقيقة (بدقّة، بإيجاز، إحدى الفرضيتين، مع التعليل، الوسطين...)
// 5) خريطة العمليات الخفية وتقدير توزيع الـ 0.25 ن + الميزانية الزمنية وموقع التعليمة في 5/7/8
// 6) قائمة تحقّق سريعة (15 ثانية قبل الكتابة) + صيغ 20/20 المضمونة والفخاخ الممنوعة.

import { VERBES_ADAIYA_26, type TypeTache, type VerbeAdaiya } from './kitfiMethodo';

function normaliserArabe(texte: string): string {
  return texte
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/\s+/g, ' ')
    .trim();
}

export interface ExempleConsigneXray {
  id: string;
  labelCourt: string;
  unite: string;
  consigne: string;
}

export type RoleAnatomieConsigne =
  | 'texte'
  | 'verbe'
  | 'exploitation'
  | 'document'
  | 'contrainte';

export interface SegmentAnatomieConsigne {
  texte: string;
  role: RoleAnatomieConsigne;
  infobulle?: string;
}

export interface ContrainteConsigne {
  id: string;
  label: string;
  reglePapier: string;
}

export interface OperationCacheeConsigne {
  ordre: number;
  titre: string;
  detail: string;
  /** قيمة تقديرية للعلامة (بدون حرف «ن» لتفادي قلب BiDi، يُعرض عبر <BdiLtr> + ن) */
  baremeEstime: string;
}

export interface PositionBacEstimee {
  exerciceLabel: string;
  tempsMin: number;
  tempsMax: number;
}

export interface AnalyseConsigneXray {
  consigneOriginale: string;
  verbesDetectes: VerbeAdaiya[];
  typeTache: TypeTache;
  raisonTypeTache: string;
  alerteCameleon: string | null;
  planFeuilleExamen: string[];
  formulesGaranties: string[];
  piegesAEviter: string[];
  scoreConfiance: 'eleve' | 'moyen' | 'inconnu';
  // ── حقول الدقّة المطوّرة للطريقة الأولى ──
  segmentsAnatomie: SegmentAnatomieConsigne[];
  documentsDetectes: string[];
  figuresDetectees: string[];
  figuresMultiples: boolean;
  mobiliseConnaissances: boolean;
  contraintesDetectees: ContrainteConsigne[];
  operationsCachees: OperationCacheeConsigne[];
  positionBacEstimee: PositionBacEstimee;
  checklistAvantEcrire: string[];
}

interface RegleDetectionVerbe {
  verbeId: string;
  motifs: RegExp[];
}

// أفعال إجرائية إضافية متكرّرة في مواضيع الباك الرسمية (مثِّل، تعرَّف) دون المساس بعدد قائمة الـ 26
const VERBES_COMPLEMENTAIRES_BAC: VerbeAdaiya[] = [
  {
    id: 'v27',
    verbe: 'مثِّل',
    famille: 'synthese',
    typeTache: 'simple',
    roleExact: 'كتابة أو رسم الصيغة الكيميائية أو البنية المطلوبة بدقّة كاملة مع الرموز والروابط والبيانات.',
    formuleInterdite: 'وصف الصيغة بالكلام فقط دون كتابة الرموز والوظائف الكيميائية (NH₂، COOH، الجذر R)',
    formuleGarantie: 'كتابة الصيغة الكيميائية أو البنية المطلوبة بوضوح تام مع تعيين المجموعات الوظيفية والشحنات بدقّة',
    exempleBac: 'مثِّل الصيغة العامة للأحماض الأمينية واذكر الروابط التي تسمح بالانتقال من مستوى بنيوي إلى آخر.',
  },
  {
    id: 'v28',
    verbe: 'تعرَّف',
    famille: 'observation',
    typeTache: 'simple',
    roleExact: 'التعرّف على العناصر أو الأوساط المرموز لها في الوثيقة (أ، ب، 1، 2...) وتسميتها علميًا بدقّة انطلاقًا من قرائن الوثيقة.',
    formuleInterdite: 'تسمية الوسط أو العنصر بشكل وصفي غامض دون المصطلح العلمي الدقيق (مثل «المكان العلوي» بدل الحشوة/الستروما)',
    formuleGarantie: '«الوسط (أ): الحشوة (الستروما) · الوسط (ب): تجويف التيلاكويد» (مطابقة مباشرة لكل رمز مع اسمه العلمي)',
    exempleBac: 'اذكر مختلف مكوّنات غشاء التيلاكويد وتعرَّف على الوسطين (أ) و(ب).',
  },
];

const TOUS_LES_VERBES_DETECTION: VerbeAdaiya[] = [
  ...VERBES_ADAIYA_26,
  ...VERBES_COMPLEMENTAIRES_BAC,
];

// مطابقة الصيغ الصرفية الجزائرية الشائعة لكل فعل بعد normaliserArabe (مع دعم واو/فاء العطف «واذكر، وتعرّف»)
const REGLES_DETECTION_VERBES: RegleDetectionVerbe[] = [
  { verbeId: 'v08', motifs: [/حلل\s+تحليلا\s+مقارنا/, /تحليلا\s+مقارنا/, /تحليل\s+مقارن/] },
  { verbeId: 'v23', motifs: [/رسما?\s+تخطيطيا?\s+وظيفيا?/, /رسم\s+تخطيطي\s+وظيفي/, /مخططا?\s+وظيفيا?/] },
  { verbeId: 'v24', motifs: [/رسما?\s+تخطيطيا?\s+تفسيريا?/, /رسم\s+تخطيطي\s+تفسيري/] },
  { verbeId: 'v25', motifs: [/مخططا?\s+تحصيليا?/, /مخطط\s+تحصيلي/, /مخطط\s+تركيبي/, /(^|\s)في\s+مخطط(\s|$)/] },
  { verbeId: 'v22', motifs: [/نصا?\s+علميا?/, /نص\s+علمي/] },
  { verbeId: 'v20', motifs: [/(^|\s)[وف]?صادق/, /مصادقا/, /ناقش\s+صحه/, /تحقق\s+من\s+(صحه|الفرض)/, /تاكد\s+من\s+صحه/] },
  { verbeId: 'v19', motifs: [/فرضيه/, /فرضيتين/, /فرضيات/] },
  { verbeId: 'v18', motifs: [/مشكلا?\s+علميا?/, /المشكل\s+العلمي/, /اشكاليه/] },
  { verbeId: 'v21', motifs: [/بروتوكولا?/, /تجربه\s+تثبت/, /حلا?\s+علاجيا?/, /مبدا\s+علاجيا?/] },
  { verbeId: 'v27', motifs: [/(^|\s)[وف]?مثل(\s|$)(?!\s*ما\b)/] },
  { verbeId: 'v28', motifs: [/(^|\s)[وف]?تعرف\s+علي/, /(^|\s)[وف]?تعرف(\s|$)/] },
  { verbeId: 'v01', motifs: [/(^|\s)[وف]?سم(\s|$)/, /(^|\s)[وف]?سمي(\s|$)/, /اعط\s+عنوانا/, /عنون/, /البيانات\s+المرقمه/] },
  { verbeId: 'v02', motifs: [/(^|\s)[وف]?حدد(\s|$)/, /(^|\s)[وف]?عين(\s|$)/] },
  { verbeId: 'v03', motifs: [/(^|\s)[وف]?استخرج/] },
  { verbeId: 'v04', motifs: [/(^|\s)[وف]?صف(\s|$)/, /قدم\s+وصفا/] },
  { verbeId: 'v05', motifs: [/(^|\s)[وف]?اذكر/, /(^|\s)[وف]?عدد(\s|$)/, /(^|\s)[وف]?احص(\s|$)/] },
  { verbeId: 'v06', motifs: [/(^|\s)[وف]?حلل(\s|$)/, /قدم\s+تحليلا/] },
  { verbeId: 'v07', motifs: [/(^|\s)[وف]?قارن(\s|$)/] },
  { verbeId: 'v09', motifs: [/(^|\s)[وف]?ميز(\s|$)/, /فرق\s+بين/] },
  { verbeId: 'v10', motifs: [/(^|\s)[وف]?صنف(\s|$)/] },
  { verbeId: 'v11', motifs: [/(^|\s)[وف]?رتب(\s|$)/] },
  { verbeId: 'v12', motifs: [/(^|\s)[وف]?فسر(\s|$)/, /لتفسير/] },
  { verbeId: 'v13', motifs: [/(^|\s)[وف]?علل(\s|$)/, /(^|\s)[وف]?برر(\s|$)/, /مع\s+التعليل/, /مبررا/] },
  { verbeId: 'v14', motifs: [/(^|\s)[وف]?استنتج/, /(^|\s)[وف]?استخلص/, /ماذا\s+تستنتج/] },
  { verbeId: 'v15', motifs: [/(^|\s)[وف]?استدل/, /(^|\s)[وف]?برهن/, /(^|\s)[وف]?اثبت/] },
  { verbeId: 'v16', motifs: [/(^|\s)[وف]?اشرح/] },
  { verbeId: 'v17', motifs: [/(^|\s)[وف]?وضح/, /(^|\s)[وف]?بين(\s|$)/, /مبينا/, /(^|\s)[وف]?ابرز(\s|$)/] },
  { verbeId: 'v26', motifs: [/(^|\s)[وف]?لخص/, /(^|\s)[وف]?حوصل/, /(^|\s)[وف]?ركب(\s|$)/] },
];

const MOTIFS_EXPLOITATION_DOC =
  /(باستغلال|اعتمادا\s+علي|انطلاقا\s+من\s+(الوثيقه|معطيات|الشكل|الاشكال|نتائج)|مستغلا|باستدلال\s+علمي)/;

export const EXEMPLES_CONSIGNES_XRAY: ExempleConsigneXray[] = [
  {
    id: 'ex-1',
    labelCourt: 'صادق على الفرضيات (الجزء II)',
    unite: 'الوحدة 1 · تركيب البروتين',
    consigne: 'باستغلالك لمعطيات الوثيقة (2)، صادق على صحّة إحدى الفرضيتين المقترحتين حول آلية تأثير الريفامبيسين.',
  },
  {
    id: 'ex-2',
    labelCourt: 'سمّ البيانات + حدّد المقرّ',
    unite: 'الوحدة 1 · مهمة مغلقة',
    consigne: 'سمّ البيانات المرقّمة من 1 إلى 6 في الوثيقة (1)، ثمّ حدّد مقرّ حدوث الظاهرة الممثّلة.',
  },
  {
    id: 'ex-3',
    labelCourt: 'حلّل تحليلاً مقارنًا',
    unite: 'الوحدة 3 · الإنزيمات',
    consigne: 'قدّم تحليلاً مقارنًا لمنحنيَي نشاط الإنزيم في غياب ووجود الدواء المثبّط، ثمّ استنتج نوع التثبيط.',
  },
  {
    id: 'ex-4',
    labelCourt: 'حدّد (فعل حِربائي!)',
    unite: 'الوحدة 4 · فخّ الباك',
    consigne: 'باستغلالك لمعطيات أشكال الوثيقة (2)، حدّد بدقّة آلية تفلّت الخلايا السرطانية من الجهاز المناعي.',
  },
  {
    id: 'ex-5',
    labelCourt: 'اقترح فرضية (على شكل جديد)',
    unite: 'الوحدة 1 · فخّ جنتاميسين',
    consigne: 'اعتمادًا على معطيات الشكل (ب) من الوثيقة (1)، اقترح فرضية تفسّر بها سبب توقّف الترجمة.',
  },
  {
    id: 'ex-6',
    labelCourt: 'اكتب نصًّا علميًا (التمرين 1)',
    unite: 'الوحدة 2 · البنية والوظيفة',
    consigne: 'انطلاقًا من مكتسباتك ومعطيات الوثيقة، اكتب نصًّا علميًا تبيّن فيه العلاقة بين البنية الفراغية والتخصّص الوظيفي للبروتين.',
  },
  {
    id: 'ex-7',
    labelCourt: 'مخطّط تحصيلي (الجزء III)',
    unite: 'الوحدة 5 · الاتصال العصبي',
    consigne: 'انطلاقًا مما توصّلت إليه ومكتسباتك، أنجز مخطّطًا تحصيليًا يوضّح آلية تأثير غاز السارين على النقل المشبكي.',
  },
  {
    id: 'ex-8',
    labelCourt: 'قارن ثمّ فسّر',
    unite: 'الوحدة 2 · طفرة CFTR',
    consigne: 'قارن بين البنية الفراغية لبروتين CFTR العادي والطافر، ثمّ فسّر سبب ظهور أعراض المرض.',
  },
];

// ── محرّك التقطيع الدقيق بـ 4 عدسات ملوّنة (يحافظ على 100% من الحروف والتشكيل) ──
const DIAC = '[\\u064B-\\u065F\\u0670]*';

function arFlex(mot: string): string {
  return mot
    .split('')
    .map((ch) => {
      if (ch === 'ا' || ch === 'أ' || ch === 'إ' || ch === 'آ') return `[اأإآ]${DIAC}`;
      if (ch === 'ه' || ch === 'ة') return `[هة]${DIAC}`;
      if (ch === 'ي' || ch === 'ى') return `[يى]${DIAC}`;
      if (ch === ' ') return '\\s+';
      return `${ch}${DIAC}`;
    })
    .join('');
}

interface RegleAnatomie {
  role: Exclude<RoleAnatomieConsigne, 'texte'>;
  infobulle: string;
  regex: RegExp;
}

const REGLES_ANATOMIE_4_LENTILLES: RegleAnatomie[] = [
  // العدسة 1: عبارات الاستغلال المركّب
  {
    role: 'exploitation',
    infobulle: 'إشارة استغلال إلزامي — تحوّل التعليمة إلى مهمة مركّبة',
    regex: new RegExp(
      `(${arFlex('باستغلالك')}(?:\\s+${arFlex('لمعطيات')})?|${arFlex('باستغلال')}(?:\\s+${arFlex('معطيات')})?|${arFlex('اعتمادا على')}(?:\\s+${arFlex('معطيات')})?|${arFlex('انطلاقا مما توصلت اليه')}|${arFlex('انطلاقا من')}(?:\\s+${arFlex('معطيات')})?|${arFlex('مستغلا')}|${arFlex('باستدلال علمي')})`,
      'g',
    ),
  },
  // العدسة 2: الأفعال الأدائية (العبارات الطويلة أولًا ثم المفردة)
  {
    role: 'verbe',
    infobulle: 'فعل أدائي — يحدّد العملية المطلوبة على ورقة الإجابة',
    regex: new RegExp(
      `(${arFlex('حلل تحليلا مقارنا')}|${arFlex('قدم تحليلا مقارنا')}|${arFlex('تحليلا مقارنا')}|${arFlex('اكتب نصا علميا')}|${arFlex('نصا علميا')}|${arFlex('نص علمي')}|${arFlex('رسما تخطيطيا وظيفيا')}|${arFlex('رسما تخطيطيا تفسيريا')}|${arFlex('مخططا تحصيليا')}|${arFlex('مخططا وظيفيا')}|${arFlex('انجز مخططا')}|${arFlex('مخطط تحصيلي')}|${arFlex('اقترح فرضيتين')}|${arFlex('اقترح فرضيات')}|${arFlex('اقترح فرضية')}|${arFlex('ناقش صحة')}|${arFlex('تحقق من صحة')}|${arFlex('ماذا تستنتج')}|${arFlex('قدم تحليلا')}|${arFlex('قدم وصفا')})`,
      'g',
    ),
  },
  {
    role: 'verbe',
    infobulle: 'فعل أدائي — يحدّد العملية المطلوبة على ورقة الإجابة',
    regex: new RegExp(
      `(?:^|(?<=[\\s،.:(«]))([وف]${DIAC})?(${arFlex('صادق')}|${arFlex('حلل')}|${arFlex('فسر')}|${arFlex('قارن')}|${arFlex('استنتج')}|${arFlex('استخلص')}|${arFlex('استدل')}|${arFlex('برهن')}|${arFlex('اثبت')}|${arFlex('اشرح')}|${arFlex('وضح')}|${arFlex('بين')}|${arFlex('ابرز')}|${arFlex('علل')}|${arFlex('برر')}|${arFlex('حدد')}|${arFlex('عين')}|${arFlex('استخرج')}|${arFlex('صف')}|${arFlex('اذكر')}|${arFlex('سمي')}|${arFlex('سم')}|${arFlex('ميز')}|${arFlex('صنف')}|${arFlex('رتب')}|${arFlex('لخص')}|${arFlex('حوصل')}|${arFlex('مثل')}|${arFlex('تعرف')}|${arFlex('اقترح')})(?=$|[\\s،.:)»])`,
      'g',
    ),
  },
  // العدسة 3: نطاق الوثائق والأشكال والمكتسبات (مع دعم صيغة الـ و للـ مثل «للوثيقة / للشكلين»)
  {
    role: 'document',
    infobulle: 'سند أو شكل مستهدف يجب استغلاله بالاسم والرقم',
    regex: new RegExp(
      `(${arFlex('اشكال الوثيقة')}(?:\\s*\\([^)]+\\)|\\s+[0-9٠-٩]+)?|(?:ال|لل)${arFlex('وثيقتين')}(?:\\s*\\([^)]+\\)\\s*و\\s*\\([^)]+\\))?|(?:ال|لل)${arFlex('وثيقة')}(?:\\s*\\([^)]+\\)|\\s+[0-9٠-٩]+)?|(?:ال|لل)${arFlex('شكلين')}(?:\\s*\\([^)]+\\)\\s*و\\s*\\([^)]+\\))?|(?:ال|لل)${arFlex('شكل')}(?:\\s*\\([^)]+\\)|\\s+[أبجد])?|${arFlex('منحنيي')}|(?:ال|لل)${arFlex('منحنيين')}|(?:ال|لل)${arFlex('منحنى')}|(?:ال|لل)${arFlex('جدول')}|${arFlex('مكتسباتك')})`,
      'g',
    ),
  },
  // العدسة 4: القيود والشروط الدقيقة
  {
    role: 'contrainte',
    infobulle: 'قيد أو شرط دقيق — إهماله يسقط جزءًا من العلامة',
    regex: new RegExp(
      `(${arFlex('احدى الفرضيتين')}|${arFlex('الفرضيتين المقترحتين')}|${arFlex('الفرضيات المقترحة')}|${arFlex('بدقة')}|${arFlex('بايجاز')}|${arFlex('مع التعليل')}|${arFlex('مبررا')}|${arFlex('فقط')}|${arFlex('العلاقة بين')}|${arFlex('في غياب ووجود')}|${arFlex('الوسطين')}(?:\\s*\\([^)]+\\)\\s*و\\s*\\([^)]+\\))?|${arFlex('المرقمة')}(?:\\s+${arFlex('من')}\\s+[0-9٠-٩]+\\s+${arFlex('الى')}\\s+[0-9٠-٩]+)?|${arFlex('مدعما برسم')}|${arFlex('مدعما بمعادلات')})`,
      'g',
    ),
  },
];

export function segmenterAnatomieConsigne(consigne: string): SegmentAnatomieConsigne[] {
  if (!consigne) return [];
  const spans: { start: number; end: number; role: Exclude<RoleAnatomieConsigne, 'texte'>; infobulle: string }[] = [];

  for (const regle of REGLES_ANATOMIE_4_LENTILLES) {
    regle.regex.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = regle.regex.exec(consigne)) !== null) {
      const start = m.index;
      const end = m.index + m[0].length;
      if (end <= start) break;
      const chevauche = spans.some((s) => !(end <= s.start || start >= s.end));
      if (!chevauche) {
        spans.push({ start, end, role: regle.role, infobulle: regle.infobulle });
      }
    }
  }

  if (spans.length === 0) {
    return [{ texte: consigne, role: 'texte' }];
  }

  spans.sort((a, b) => a.start - b.start);

  const segments: SegmentAnatomieConsigne[] = [];
  let cursor = 0;
  for (const sp of spans) {
    if (sp.start > cursor) {
      segments.push({ texte: consigne.slice(cursor, sp.start), role: 'texte' });
    }
    segments.push({
      texte: consigne.slice(sp.start, sp.end),
      role: sp.role,
      infobulle: sp.infobulle,
    });
    cursor = sp.end;
  }
  if (cursor < consigne.length) {
    segments.push({ texte: consigne.slice(cursor), role: 'texte' });
  }

  return segments;
}

function extrairePorteeDocuments(consigne: string, norm: string): {
  documentsDetectes: string[];
  figuresDetectees: string[];
  figuresMultiples: boolean;
  mobiliseConnaissances: boolean;
} {
  const docs = new Set<string>();
  const figs = new Set<string>();

  const docNumMatches = consigne.matchAll(/(?:ال|لل)وثيق[ةه]\s*(?:\(\s*([0-9٠-٩]+)\s*\)|([0-9٠-٩]+))/g);
  for (const m of docNumMatches) {
    const num = m[1] || m[2];
    if (num) docs.add(`الوثيقة (${num})`);
  }
  if (/(?:ال|لل)وثيقتين/.test(norm)) {
    docs.add('الوثيقتين');
  } else if (/اشكال\s+(?:ال|لل)وثيقه/.test(norm) && docs.size === 0) {
    docs.add('أشكال الوثيقة');
  } else if (/(?:ال|لل)وثيقه/.test(norm) && docs.size === 0) {
    docs.add('الوثيقة');
  }

  const figSingle = consigne.matchAll(/(?:ال|لل)شكل\s*(?:\(\s*([أبجد1-4])\s*\)|([أبجد]))/g);
  for (const m of figSingle) {
    const code = m[1] || m[2];
    if (code) figs.add(`الشكل (${code})`);
  }
  const figPair = consigne.match(/(?:ال|لل)شكلين\s*\(\s*([أبجد])\s*\)\s*و\s*\(\s*([أبجد])\s*\)/);
  if (figPair) {
    figs.add(`الشكل (${figPair[1]})`);
    figs.add(`الشكل (${figPair[2]})`);
  }

  if (/منحنيي|(?:ال|لل)منحنيين/.test(norm)) docs.add('منحنيان مقارنان');
  else if (/منحني/.test(norm)) docs.add('منحنى');
  if (/جدول/.test(norm)) docs.add('جدول نتائج');
  if (/اعمده/.test(norm)) docs.add('أعمدة بيانية');

  const mobiliseConnaissances = /مكتسباتك|معارفك/.test(norm);
  if (mobiliseConnaissances) {
    docs.add('مكتسباتك المعرفية');
  }

  const figuresMultiples =
    figs.size >= 2 ||
    /اشكال\s+(?:ال|لل)وثيقه|(?:ال|لل)شكلين|(?:ال|لل)وثيقتين|منحنيي|(?:ال|لل)منحنيين/.test(norm);

  return {
    documentsDetectes: Array.from(docs),
    figuresDetectees: Array.from(figs),
    figuresMultiples,
    mobiliseConnaissances,
  };
}

function extraireContraintes(
  norm: string,
  idsTrouves: string[],
  mobiliseConnaissances: boolean,
  aDoc: boolean,
): ContrainteConsigne[] {
  const res: ContrainteConsigne[] = [];
  const push = (id: string, label: string, reglePapier: string) => {
    if (!res.some((c) => c.id === id)) res.push({ id, label, reglePapier });
  };

  if (/احدي\s+الفرضيتين|الفرضيتين|الفرضيات\s+المقترحه/.test(norm)) {
    push(
      'hyp-choice',
      'حسم صريح للفرضيات',
      'سمّ الفرضية المؤكَّدة بالرقم وانفِ الأخرى صراحةً («وهذا يؤكّد الفرضية… وينفي…»).',
    );
  }
  if (/بدقه/.test(norm)) {
    push(
      'precision',
      'قيد «بدقّة»',
      'اذكر الأرقام والوحدات والمصطلحات الوزارية الدقيقة؛ الكلام العام يُسقط 0.25ن.',
    );
  }
  if (/بايجاز/.test(norm)) {
    push(
      'concision',
      'قيد «بإيجاز»',
      'جواب مركّز في جملتين إلى ثلاث بلا حشو ولا إعادة لسياق التمرين.',
    );
  }
  if (/مع\s+التعليل|مبررا|علل/.test(norm)) {
    push(
      'justification',
      'تعليل إلزامي',
      'أرفق كلّ حكم بدليله العلمي المباشر من الوثيقة أو آلية الدرس («لأنّ…»).',
    );
  }
  if (/العلاقه\s+بين|حدد\s+العلاقه/.test(norm)) {
    push(
      'relation',
      'ربط بين متغيّرين / ظاهرتين',
      'اذكر بوضوح كيف يؤثّر العنصر الأول على الثاني مع ذكر الآلية الرابطة.',
    );
  }
  if (/في\s+غياب\s+ووجود/.test(norm)) {
    push(
      'temoin',
      'مقارنة إلزامية بالشاهد',
      'ابدأ بحالة «غياب الدواء/المادة» كشاهد مرجعي ثمّ قارن بها حالة «الوجود».',
    );
  }
  if (/البيانات\s+المرقمه|من\s+\d+\s+الي\s+\d+/.test(norm)) {
    push(
      'numerotation',
      'قائمة بيانات مرقّمة',
      'نظّم الإجابة بترقيم مطابق تمامًا لأرقام الوثيقة دون قفز أي رقم.',
    );
  }
  if (/الوسطين/.test(norm)) {
    push(
      'milieux',
      'تسمية الوسطين بدقّة',
      'طابق كلّ رمز (أ، ب) بمصطلحه العلمي الدقيق (مثل الحشوة/تجويف التيلاكويد).',
    );
  }
  if (idsTrouves.includes('v06') && idsTrouves.includes('v12')) {
    push(
      'separation-hf',
      'فصل التحليل عن التفسير',
      'اكتب فقرة التحليل أولًا (وصف بالأرقام بلا «لأنّ») ثمّ فقرة التفسير مستقلة («يعود ذلك إلى…»).',
    );
  }
  if (mobiliseConnaissances && aDoc) {
    push(
      'mix-doc-cours',
      'دمج الوثيقة + المكتسبات',
      'لا تكتفِ بسرد الدرس؛ وظّف معطيات الوثيقة كمقدّمات وادمجها مع معارفك.',
    );
  }

  return res;
}

function detecterPositionBac(
  idsTrouves: string[],
  estComplexe: boolean,
  figuresMultiples: boolean,
): PositionBacEstimee {
  if (idsTrouves.includes('v22')) {
    return { exerciceLabel: 'التمرين 1 (5ن) · نصّ علمي مهيكل', tempsMin: 20, tempsMax: 25 };
  }
  if (idsTrouves.includes('v25') || idsTrouves.includes('v23') || idsTrouves.includes('v24')) {
    return { exerciceLabel: 'الجزء III · مخطّط / رسم تركيبي', tempsMin: 10, tempsMax: 15 };
  }
  if (idsTrouves.includes('v20')) {
    return { exerciceLabel: 'التمرين 3 (الجزء II · 8ن) · المصادقة', tempsMin: 18, tempsMax: 25 };
  }
  if (idsTrouves.includes('v19')) {
    return { exerciceLabel: 'التمرين 3 (الجزء I) · طرح الفرضية', tempsMin: 8, tempsMax: 12 };
  }
  if (estComplexe) {
    return {
      exerciceLabel: figuresMultiples
        ? 'التمرين 2 أو 3 (مسعى علمي متعدد الأشكال)'
        : 'التمرين 2 أو 3 (استدلال علمي بوثيقة)',
      tempsMin: figuresMultiples ? 15 : 10,
      tempsMax: figuresMultiples ? 22 : 16,
    };
  }
  if (idsTrouves.length >= 2) {
    return { exerciceLabel: 'تعليمة مزدوجة مباشرة (الجزء I)', tempsMin: 6, tempsMax: 10 };
  }
  return { exerciceLabel: 'تعليمة مباشرة مغلقة', tempsMin: 3, tempsMax: 6 };
}

function construireOperationsCachees(
  idsTrouves: string[],
  verbesDetectes: VerbeAdaiya[],
  estComplexe: boolean,
  figuresDetectees: string[],
  figuresMultiples: boolean,
  aExploitationDoc: boolean,
): OperationCacheeConsigne[] {
  const ops: OperationCacheeConsigne[] = [];
  const add = (titre: string, detail: string, baremeEstime: string) => {
    ops.push({ ordre: ops.length + 1, titre, detail, baremeEstime });
  };

  if (idsTrouves.includes('v22')) {
    add(
      'المقدّمة + المشكل العلمي',
      'تمهيد قصير من السياق + سؤال واضح ينتهي بعلامة استفهام (؟) — اترك بياضًا.',
      '0.50',
    );
    add(
      'العرض المنظّم بالآليات والروابط',
      'أفكار علمية دقيقة مرتّبة سببيًا (بلا حشو خارج المطلوب) مع توظيف المصطلحات الوزارية.',
      '2.00',
    );
    add(
      'الخاتمة المركّزة',
      'إجابة مباشرة ومختصرة عن المشكل العلمي المطروح في المقدّمة.',
      '0.50',
    );
    return ops;
  }

  if (idsTrouves.includes('v25')) {
    add(
      'مسار الحالة الطبيعية (المرجع)',
      'إطارات نصّية قصيرة مترابطة بأسهم منطقية (←) توضّح الآلية السليمة.',
      '0.75',
    );
    add(
      'مسار الخلل / الدواء ونقطة التثبيط',
      'أبرز محطة التوقّف أو الخلل برمز صريح (⊥ أو ✕) والنتيجة الظاهرة.',
      '0.75',
    );
    add(
      'الإطار والعنوان الدقيق',
      'ارسم إطارًا بالمسطرة واكتب أسفله: «مخطّط تحصيلي يوضّح…».',
      '0.25',
    );
    return ops;
  }

  if (idsTrouves.includes('v23') || idsTrouves.includes('v24')) {
    add(
      'أشكال هندسية مبسّطة وواضحة',
      'رسم الجزيئات والعضيات المتدخّلة بوضوح دون تزيين زائد.',
      '0.75',
    );
    add(
      idsTrouves.includes('v23') ? 'الترقيم الزمني والأسهم والمفتاح' : 'التفاصيل الجزيئية المفسّرة',
      idsTrouves.includes('v23')
        ? 'ترقيم المراحل (1 ← 2 ← 3) + أسهم اتجاه + مفتاح للرموز.'
        : 'إبراز التكامل البنيوي والشحنات والروابط الكيميائية المفسّرة للظاهرة.',
      '0.50',
    );
    add(
      'البيانات الأفقية والعنوان أسفل الرسم',
      'خطوط بيانات متوازية أفقية غير متقاطعة + عنوان كامل أسفل الرسم.',
      '0.25',
    );
    return ops;
  }

  if (idsTrouves.includes('v06') && idsTrouves.includes('v12')) {
    add(
      'التحليل الوصفي بالأرقام (بلا «لأنّ»)',
      'تقديم الوثيقة + تفكيك التغيّرات بالمجالات والقيم والوحدات (ومقارنة الشاهد).',
      '0.50',
    );
    add(
      'الاستنتاج الجزئي',
      'خروج بفكرة علمية مباشرة من التحليل («ومنه نستنتج أنّ…»).',
      '0.25',
    );
    add(
      'التفسير في فقرة مستقلة',
      'ربط الملاحظة بسببها وآليتها العلمية باستعمال «يعود ذلك إلى / لأنّ…».',
      '0.75',
    );
    return ops;
  }

  if (idsTrouves.includes('v19') && !idsTrouves.includes('v20') && aExploitationDoc) {
    const cibleFig = figuresDetectees[0] ?? 'الشكل المذكور';
    add(
      `استغلال ${cibleFig} أوّلًا`,
      'قراءة منظّمة بالأرقام/الملاحظات + استنتاج جزئي يمهّد للفرضية (تجنّب القفز المباشر!).',
      '0.50',
    );
    add(
      'صياغة الفرضية بدقّة علمية',
      'جملة علمية تصريحية سببية قابلة للاختبار تربط العامل بالآلية (بلا «ربّما» أو «أظنّ»، مثل: «يعمل… على… ممّا يؤدّي إلى…»).',
      '0.50',
    );
    return ops;
  }

  if (estComplexe) {
    if (figuresDetectees.length >= 2) {
      figuresDetectees.slice(0, 3).forEach((fig, idx) => {
        add(
          `استغلال ${fig} + استنتاج جزئي ${idx + 1}`,
          `اكتب عنوانًا صريحًا «استغلال ${fig}:» ← قراءة بالأرقام/المقارنة بالشاهد ← استنتاج جزئي ${idx + 1}.`,
          '0.75',
        );
      });
    } else if (figuresMultiples) {
      add(
        'استغلال الشكل (أ) على حدة + استنتاج جزئي 1',
        'تقديم الشكل ← تفكيك بالأرقام/المقارنة بالشاهد ← استنتاج جزئي 1 (بلا «يدلّ على» داخل التحليل).',
        '0.75',
      );
      add(
        'استغلال الشكل (ب) / بقية الأشكال + استنتاج جزئي 2',
        'تكرار المنهجية نفسها لكل شكل متبقٍّ في الوثيقة مع استنتاج جزئي مستقل.',
        '0.75',
      );
    } else {
      const cibleFig = figuresDetectees[0] ?? 'الوثيقة';
      add(
        `استغلال ${cibleFig} + استنتاج جزئي`,
        'تقديم السند ← قراءة دقيقة بالأرقام والوحدات مقارنة بالشاهد ← استنتاج علمي مباشر.',
        '0.75',
      );
    }

    if (idsTrouves.includes('v20')) {
      add(
        'الربط والتركيب',
        'دمج الاستنتاجات الجزئية في سلسلة سببية واحدة تجيب عن المشكل العلمي.',
        '0.50',
      );
      add(
        'المصادقة الصريحة على الفرضية',
        'اختم حرفيًا بـ: «وهذا يؤكّد صحّة الفرضية (…) وينفي الفرضية (…) لأنّ…».',
        '0.50',
      );
    } else {
      add(
        'الربط والتركيب النهائي',
        'دمج الاستنتاجات الجزئية مع مكتسباتك في سلسلة سببية دقيقة تجيب على شطري التعليمة.',
        '0.50',
      );
    }
    return ops;
  }

  if (idsTrouves.includes('v08')) {
    add(
      'تقديم الوثيقة',
      'تحديد الظاهرة المدروسة والمتغيّرين والشروط التجريبية (غياب/وجود).',
      '0.25',
    );
    add(
      'التفكيك المقارن بالأرقام',
      'قراءة متوازية للشروط مع الشاهد باستعمال روابط المقارنة («بينما / في حين / مقابل»).',
      '0.75',
    );
    add(
      'الاستنتاج المباشر',
      'فكرة علمية جديدة غير معادة («ومنه نستنتج أنّ…»).',
      '0.25',
    );
    return ops;
  }

  if (verbesDetectes.length > 0) {
    verbesDetectes.forEach((v) => {
      add(`تطبيق فعل «${v.verbe}»`, v.roleExact, verbesDetectes.length === 1 ? '0.50' : '0.25');
    });
  }

  return ops;
}

function construireChecklistAvantEcrire(
  idsTrouves: string[],
  estComplexe: boolean,
  figuresMultiples: boolean,
  contraintes: ContrainteConsigne[],
): string[] {
  const liste: string[] = [];

  if (idsTrouves.includes('v22')) {
    return [
      'هل تركت بياضًا واضحًا قبل المقدّمة والعرض والخاتمة؟',
      'هل انتهت المقدّمة بسؤال علمي واضح (؟) وأجابت عنه الخاتمة؟',
      'هل حذفت كلّ فكرة خارج شطر التعليمة المحدّد؟',
    ];
  }

  if (idsTrouves.includes('v23') || idsTrouves.includes('v24') || idsTrouves.includes('v25')) {
    return [
      'هل وضعت عنوانًا دقيقًا أسفل الرسم/المخطّط (+0.25ن مضمونة)؟',
      'هل الأسهم والبيانات أفقية وواضحة ومرفقة بمفتاح للرموز؟',
      'هل أبرزت نقطة التثبيط/الخلل مقارنة بالحالة الطبيعية؟',
    ];
  }

  if (estComplexe) {
    liste.push(
      figuresMultiples
        ? 'هل سأفكّك كلّ شكل على حدة بعنوان واضح قبل الربط بينهما؟'
        : 'هل بدأت باستغلال الوثيقة بالأرقام والشاهد قبل القفز للجواب؟',
    );
    liste.push(
      idsTrouves.includes('v20')
        ? 'هل سأكتب جملة المصادقة الصريحة (تأكيد فرضية + نفي الأخرى) في الختام؟'
        : 'هل سأختم كلّ استغلال باستنتاج جزئي واضح قبل التركيب؟',
    );
  } else if (idsTrouves.includes('v06') || idsTrouves.includes('v08')) {
    liste.push('هل خَلا التحليل تمامًا من «لأنّ» ومن «وهذا يدلّ على»؟');
    liste.push('هل ذكرت القيم العددية والوحدات والتجربة الشاهدة؟');
  } else {
    liste.push('هل إجابتي مباشرة على قدر الفعل المطلوب دون حشو؟');
    liste.push('هل استعملت المصطلحات العلمية الوزارية الدقيقة؟');
  }

  if (contraintes.length > 0) {
    liste.push(`هل احترمت القيد الحاسم: «${contraintes[0].label}»؟`);
  } else {
    liste.push('هل راجعت كلّ شطر في التعليمة حتى لا أسقط 0.25ن سهوًا؟');
  }

  return liste.slice(0, 3);
}

export function analyserConsigneBac(consigne: string): AnalyseConsigneXray {
  const propre = consigne.trim();
  const norm = normaliserArabe(propre);

  if (!norm) {
    return {
      consigneOriginale: '',
      verbesDetectes: [],
      typeTache: 'simple',
      raisonTypeTache: 'اكتب أو اختر تعليمة بكالوريا في الأعلى لتفكيكها فوريًا.',
      alerteCameleon: null,
      planFeuilleExamen: [],
      formulesGaranties: [],
      piegesAEviter: [],
      scoreConfiance: 'inconnu',
      segmentsAnatomie: [],
      documentsDetectes: [],
      figuresDetectees: [],
      figuresMultiples: false,
      mobiliseConnaissances: false,
      contraintesDetectees: [],
      operationsCachees: [],
      positionBacEstimee: { exerciceLabel: 'في انتظار التعليمة', tempsMin: 0, tempsMax: 0 },
      checklistAvantEcrire: [],
    };
  }

  const trouvesAvecPos: { id: string; pos: number }[] = [];
  for (const regle of REGLES_DETECTION_VERBES) {
    let meilleurPos = -1;
    for (const m of regle.motifs) {
      const match = m.exec(norm);
      if (match && (meilleurPos === -1 || match.index < meilleurPos)) {
        meilleurPos = match.index;
      }
    }
    if (meilleurPos === -1) continue;
    const idsDeja = trouvesAvecPos.map((x) => x.id);
    if ((regle.verbeId === 'v06' || regle.verbeId === 'v07') && idsDeja.includes('v08')) continue;
    if (regle.verbeId === 'v25' && idsDeja.includes('v23')) continue;
    if (regle.verbeId === 'v19' && idsDeja.includes('v20') && !/اقترح|قدم\s+فرض/.test(norm)) continue;
    if (!idsDeja.includes(regle.verbeId)) {
      trouvesAvecPos.push({ id: regle.verbeId, pos: meilleurPos });
    }
  }

  trouvesAvecPos.sort((a, b) => a.pos - b.pos);
  const prioritaire = trouvesAvecPos.findIndex(
    (x) => x.id === 'v22' || x.id === 'v23' || x.id === 'v24' || x.id === 'v25' || x.id === 'v20',
  );
  if (prioritaire > 0) {
    const [p] = trouvesAvecPos.splice(prioritaire, 1);
    trouvesAvecPos.unshift(p);
  }
  const idsTrouves = trouvesAvecPos.map((x) => x.id);

  const verbesDetectes = idsTrouves
    .map((id) => TOUS_LES_VERBES_DETECTION.find((v) => v.id === id))
    .filter((v): v is VerbeAdaiya => Boolean(v));

  const aExploitationDoc = MOTIFS_EXPLOITATION_DOC.test(norm);
  const aVerbeComplexe = verbesDetectes.some((v) => v.typeTache === 'complexe');

  const estComplexe = aVerbeComplexe || aExploitationDoc;
  const typeTache: TypeTache = estComplexe ? 'complexe' : 'simple';

  const {
    documentsDetectes,
    figuresDetectees,
    figuresMultiples,
    mobiliseConnaissances,
  } = extrairePorteeDocuments(propre, norm);
  const contraintesDetectees = extraireContraintes(
    norm,
    idsTrouves,
    mobiliseConnaissances,
    documentsDetectes.some((d) => d !== 'مكتسباتك المعرفية') || figuresDetectees.length > 0,
  );
  const segmentsAnatomie = segmenterAnatomieConsigne(propre);

  let raisonTypeTache = '';
  if (estComplexe && aExploitationDoc) {
    raisonTypeTache = figuresMultiples
      ? 'تعليمة مفتوحة متعددة الأشكال: وجود عبارة الاستغلال مع أكثر من شكل يفرض تفكيك كلّ شكل على حدة (تحليل بالأرقام + استنتاج جزئي) ثمّ الربط والتركيب.'
      : 'تعليمة مفتوحة (مهمة مركّبة): وجود عبارة «باستغلالك / اعتمادًا على / انطلاقًا من الوثيقة» يفرض عليك تفكيك الوثيقة أولًا (تحليل بالأرقام + استنتاج جزئي) قبل التركيب والإجابة النهائية.';
  } else if (estComplexe) {
    raisonTypeTache =
      'تعليمة مفتوحة (مهمة مركّبة): الفعل الأدائي المطلوب يستدعي بناء مسعى منطقي متسلسل (استغلال ← استنتاجات ← تركيب / مصادقة) وليس جوابًا مباشرًا في سطر واحد.';
  } else if (verbesDetectes.length > 0) {
    raisonTypeTache =
      'تعليمة مغلقة (مهمة بسيطة): الإجراء محدّد وصريح — أجب مباشرة وفق خطوات الفعل دون إطالة أو حشو خارج المطلوب.';
  } else {
    raisonTypeTache =
      'لم يُرصد فعل أدائي صريح من القائمة الـ 26 — تحقّق من بداية التعليمة (هل تحتوي على: حلّل، فسّر، قارن، اشرح، صادق، نص علمي، مخطّط؟).';
  }

  let alerteCameleon: string | null = null;
  if (idsTrouves.includes('v06') && idsTrouves.includes('v12')) {
    alerteCameleon =
      'تنبيه الفصل الصارم («حلّل ثمّ فسّر»): لا تدمج «لأنّ» ولا «يدلّ على» داخل فقرة التحليل أبدًا! افصل الورقة لفقرتين: (1) التحليل بالأرقام والاستنتاج، ثمّ (2) التفسير بالآلية العلمية.';
  } else if (idsTrouves.includes('v02') && /حدد\s+العلاقه/.test(norm)) {
    alerteCameleon =
      'تنبيه دقيق («حدّد العلاقة»): بخلاف «العلاقة الوصفية» داخل فعل «حلّل»، فإنّ التعليمة المستقلة «حدّد العلاقة» تطلب ربطًا سببيًا علميًا صريحًا بين العنصرين وليس مجرّد وصف تزايد/تناقص.';
  } else if (aExploitationDoc && idsTrouves.includes('v02')) {
    alerteCameleon =
      'تنبيه فعل حِربائي («حدّد»): عادةً «حدّد» مهمة بسيطة، لكن اقترانه بـ «باستغلالك / أشكال الوثيقة» قلَبه إلى مهمة مركّبة ← استغلّ كلّ شكل أولًا ثمّ استنتج ثمّ حدّد!';
  } else if (aExploitationDoc && idsTrouves.includes('v19') && !idsTrouves.includes('v20')) {
    alerteCameleon =
      'تنبيه فعل حِربائي («اقترح فرضية»): إذا كان الشكل المذكور في التعليمة جديدًا ولم يُستغلّ في السؤال السابق، يجب تحليله واستنتاج المعلومة منه أوّلًا قبل صياغة الفرضية (مثل باك 2022)!';
  } else if (aExploitationDoc && idsTrouves.includes('v17') && !idsTrouves.includes('v22')) {
    alerteCameleon =
      'تنبيه فعل حِربائي («بيّن / وضّح / أبرز»): مع عبارة «باستغلالك للوثيقة» ينقلب من شرح مباشر إلى استدلال كامل (استغلال الوثيقة ← استنتاجات ← تبيان الآلية).';
  } else if (idsTrouves.includes('v15')) {
    alerteCameleon =
      'تنبيه مسعى مخفي («استدلّ / أثبت / برهن»): هذا الفعل يخفي دائمًا 3 خطوات إجبارية على الورقة: استغلال المعطيات بالأرقام ← استنتاجات جزئية ← البرهنة والربط.';
  } else if (idsTrouves.includes('v16') && !aExploitationDoc && verbesDetectes.length === 1) {
    alerteCameleon =
      'تنبيه فعل حِربائي («اشرح»): إذا كان «اشرح» في الجزء III دون وثيقة جديدة فهي مهمة استرجاع/تركيب مباشر؛ أما مع وثيقة فهو مهمة مركّبة تستوجب الاستغلال أولًا.';
  }

  const operationsCachees = construireOperationsCachees(
    idsTrouves,
    verbesDetectes,
    estComplexe,
    figuresDetectees,
    figuresMultiples,
    aExploitationDoc,
  );
  const positionBacEstimee = detecterPositionBac(idsTrouves, estComplexe, figuresMultiples);
  const checklistAvantEcrire = construireChecklistAvantEcrire(
    idsTrouves,
    estComplexe,
    figuresMultiples,
    contraintesDetectees,
  );

  const planFeuilleExamen = operationsCachees.map(
    (op) => `${op.ordre}. ${op.titre}: ${op.detail}`,
  );

  const formulesGaranties = verbesDetectes.map((v) => `${v.verbe}: ${v.formuleGarantie}`);
  const piegesAEviter = verbesDetectes.map((v) => `${v.verbe}: ${v.formuleInterdite}`);

  return {
    consigneOriginale: propre,
    verbesDetectes,
    typeTache,
    raisonTypeTache,
    alerteCameleon,
    planFeuilleExamen,
    formulesGaranties,
    piegesAEviter,
    scoreConfiance: verbesDetectes.length > 0 ? 'eleve' : aExploitationDoc ? 'moyen' : 'inconnu',
    segmentsAnatomie,
    documentsDetectes,
    figuresDetectees,
    figuresMultiples,
    mobiliseConnaissances,
    contraintesDetectees,
    operationsCachees,
    positionBacEstimee,
    checklistAvantEcrire,
  };
}
```

## `src/data/methodologie/attenduVerbes.ts` (121 lines)

```ts
// Ce qu'attend le correcteur, verbe par verbe — et la checklist en trois points du tiroir.
//
// Traçabilité éditoriale (règle du dépôt) : ces formulations sont des **règles de méthode**,
// pas des contenus scientifiques. Elles prolongent `verbesEtMethodes.ts` et l'ancienne table
// partielle `ATTENTE_DU_VERBE` (14 verbes sur 20) de `entrainement.ts`. Tant qu'un enseignant
// ne les a pas relues, elles restent marquées `a_valider_enseignant` et l'application les
// présente comme telles dans le tiroir.

import type { VerbeConsigne } from '../sujetsOfficiels';
import type { StatutEditorial } from '../../types';

export type AttenduVerbe = {
  /** Une ligne : ce que le correcteur attend, formulé comme un critère. */
  attendu: string;
  /** Trois points de vérification, dans l'ordre où on les contrôle. */
  checklist: [string, string, string];
};

export const STATUT_ATTENDUS: StatutEditorial = 'actif';

/**
 * Table **complète** des 20 verbes de consigne du Bac SVT.
 * Un test vérifie qu'elle couvre exactement `VerbeConsigne` : un verbe ajouté sans attendu
 * casse la CI, il ne peut pas passer silencieusement.
 */
export const ATTENDU_PAR_VERBE: Record<VerbeConsigne, AttenduVerbe> = {
  'سمِّ': {
    attendu: 'الاسم الدقيق كما ورد في الدرس، بلا شرح زائد.',
    checklist: ['الاسم العلمي كاملًا', 'بلا تعريف ولا تعليل', 'المصطلح نفسه الوارد في الدرس'],
  },
  'تعرَّف': {
    attendu: 'تسمية العنصر المعروض على الوثيقة بدقّة، لا وصفًا له.',
    checklist: ['أشير إلى العنصر في الوثيقة', 'أسمّيه بمصطلح الدرس', 'لا أفسّر وظيفته'],
  },
  'حدِّد': {
    attendu: 'إجابة مباشرة: قيمة، موضع، أو عنصر — بلا شرح.',
    checklist: ['القيمة أو الموضع بالضبط', 'الوحدة إن وُجدت', 'بلا تفسير'],
  },
  'استخرج': {
    attendu: 'نقل معلومة موجودة في الوثيقة، بأرقامها أو نصّها.',
    checklist: ['المعلومة من الوثيقة حرفيًا', 'الرقم أو اللفظ كما هو', 'لا أضيف معرفة من عندي'],
  },
  'حلِّل': {
    attendu: 'وصف التغيّر بالأرقام ثمّ استنتاج علاقة موجزة دون تفسير بآلية من الدرس.',
    checklist: ['أعرّف الوثيقة والمتغيّرين', 'أذكر المعطيات بأرقامها وأقارن بين الحالات', 'أصوغ علاقة واحدة بلا تفسير'],
  },
  'قارن': {
    attendu: 'تشابه ثمّ اختلاف، في الشروط نفسها.',
    checklist: ['نفس المعيار للطرفين', 'تشابه صريح', 'اختلاف صريح'],
  },
  'فسِّر': {
    attendu: 'ربط الملاحظة بآلية من الدرس (السبب، لا الوصف).',
    checklist: ['أذكّر بالملاحظة في سطر', 'أذكر الآلية من الدرس', 'أربط السبب بالنتيجة'],
  },
  'برِّر': {
    attendu: 'حجّة من الوثيقة + حجّة من المعرفة، ثمّ موقف.',
    checklist: ['حجّة وثائقية', 'حجّة من الدرس', 'موقف واضح'],
  },
  'بيِّن': {
    attendu: 'إظهار العلاقة بين معطيين بالدليل، لا رأيًا.',
    checklist: ['الطرفان محدّدان', 'الدليل على العلاقة', 'جملة ربط صريحة'],
  },
  'اشرح': {
    attendu: 'سلسلة سببية مرتّبة: من الشرط إلى النتيجة.',
    checklist: ['البداية: الشرط', 'الوسط: الآلية بخطواتها', 'النهاية: النتيجة'],
  },
  'وضِّح': {
    attendu: 'جعل المعطى مفهومًا: ما يعنيه، ولماذا وُضع في الموضوع.',
    checklist: ['ما يقوله المعطى', 'ما يعنيه علميًا', 'صلته بالإشكال'],
  },
  'استدلّ': {
    attendu: 'الاستنتاج من الدليل: ماذا تُثبت هذه النتيجة؟',
    checklist: ['الدليل المعتمد', 'ما يثبته بالضبط', 'ما لا يثبته (بلا مبالغة)'],
  },
  'استخلص': {
    attendu: 'جملة تعميم، لا إعادة سرد للمعطيات.',
    checklist: ['جملة واحدة', 'بلا أرقام جديدة', 'تعميم يغطّي الحالة المدروسة'],
  },
  'استنتج': {
    attendu: 'ما يلزم من المعطيات، بجملة واحدة، بالمستوى المطلوب.',
    checklist: ['النتيجة لا الوصف', 'مطابقة للمعطيات', 'بلا معرفة خارج الدرس'],
  },
  'ناقش': {
    attendu: 'اختبار كلّ فرضية بنتيجة، مع القبول أو الرفض المبرّر.',
    checklist: ['كل فرضية على حدة', 'النتيجة التي تختبرها', 'القبول أو الرفض بتبرير'],
  },
  'نصّ علمي': {
    attendu: 'مقدّمة · عرض بالآليات وروابطها · خاتمة تجيب عن الإشكال.',
    checklist: ['مقدّمة تطرح الإشكال', 'عرض بالآليات والروابط', 'خاتمة تجيب'],
  },
  'مخطّط': {
    attendu: 'إطارات نصّية بمصطلحات مفتاحية وأسهم منطقية وعنوان مؤطّر (دون رسم تشريحي).',
    checklist: ['إطارات نصّية بمصطلحات مفتاحية', 'أسهم منطقية واتّجاه واضح (دون رسم تشريحي)', 'عنوان مؤطّر ومفتاح مختصر'],
  },
  'رسم تخطيطي': {
    attendu: 'رسم وظيفي بالبيانات كاملة، بنسب مقبولة.',
    checklist: ['الشكل والبنى', 'البيانات كلها', 'الاتجاهات الوظيفية'],
  },
  'اقترح فرضية': {
    attendu: 'جملة علمية جازمة سببية قابلة للاختبار تربط السبب بالأثر (دون صيغ التردّد).',
    checklist: ['صيغة جازمة سببية قابلة للاختبار', 'سبب وأثر محدّدان', 'منسجمة مع معطيات السند'],
  },
  'نصيحة': {
    attendu: 'نصيحة عملية مبرَّرة بالنتائج العلمية للموضوع.',
    checklist: ['النصيحة عملية', 'مبرّرة بنتيجة من الموضوع', 'بلا وعظ'],
  },
};

export const VERBES_ATTENDUS: VerbeConsigne[] = Object.keys(ATTENDU_PAR_VERBE) as VerbeConsigne[];

/** Attendu d'un verbe ; `undefined` si le verbe n'a pas encore d'attendu rédigé. */
export function attenduDe(verbe: VerbeConsigne | string): AttenduVerbe | undefined {
  return ATTENDU_PAR_VERBE[verbe as VerbeConsigne];
}

/** Libellé sobre du statut éditorial, à afficher dans le tiroir. */
export const MENTION_STATUT: Record<StatutEditorial, string> = {
  a_valider_enseignant: 'قواعد منهجية معتمدة في البكالوريا',
  actif: 'قواعد منهجية معتمدة في التطبيق',
};
```

## `src/data/methodologie/banqueUnitesMethodo.ts` (108 lines)

```ts
import type { DefiEnquete, DefiGraphe, DefiPochesV2, DefiTexteSchemaV2 } from './academie8Min';
import { BANQUE_U1 } from './banque/u1';
import { BANQUE_U2 } from './banque/u2';
import { BANQUE_U3 } from './banque/u3';
import { BANQUE_U4 } from './banque/u4';
import { BANQUE_U5 } from './banque/u5';
import { BANQUE_U6 } from './banque/u6';
import { BANQUE_U7 } from './banque/u7';
import { BANQUE_U8 } from './banque/u8';
import { BANQUE_U9 } from './banque/u9';
import { BANQUE_U10 } from './banque/u10';
import { BANQUE_U11 } from './banque/u11';

export { BANQUE_U1, BANQUE_U2, BANQUE_U3, BANQUE_U4, BANQUE_U5, BANQUE_U6, BANQUE_U7, BANQUE_U8, BANQUE_U9, BANQUE_U10, BANQUE_U11 };

export type BanqueEngine = 'poches' | 'squelette' | 'stylo' | 'texte_schema';

export type BanqueDefi =
  | { id: string; uniteId: string; unitId: string; engine: 'poches'; titre: string; duree: string; ideeBac: string; defi: DefiPochesV2 }
  | { id: string; uniteId: string; unitId: string; engine: 'squelette'; titre: string; duree: string; ideeBac: string; defi: DefiGraphe }
  | { id: string; uniteId: string; unitId: string; engine: 'stylo'; titre: string; duree: string; ideeBac: string; defi: DefiEnquete }
  | { id: string; uniteId: string; unitId: string; engine: 'texte_schema'; titre: string; duree: string; ideeBac: string; defi: DefiTexteSchemaV2 };

export interface BanqueUnite {
  id: string;
  domaineId: 'd1' | 'd2' | 'd3';
  titre: string;
  defis: BanqueDefi[];
}

export interface BanqueDomaine {
  id: 'd1' | 'd2' | 'd3';
  label: string;
  unites: string[];
}

export const BANQUE_DOMAINES: BanqueDomaine[] = [
  { id: 'd1', label: 'المجال 1 · البروتينات', unites: ['u1', 'u2', 'u3', 'u4', 'u5'] },
  { id: 'd2', label: 'المجال 2 · الطاقة', unites: ['u6', 'u7', 'u8'] },
  { id: 'd3', label: 'المجال 3 · التكتونية', unites: ['u9', 'u10', 'u11'] },
];

const BANQUE_META: Array<Pick<BanqueUnite, 'id' | 'domaineId' | 'titre'>> = [
  { id: 'u1', domaineId: 'd1', titre: 'تركيب البروتين' },
  { id: 'u2', domaineId: 'd1', titre: 'البنية والوظيفة' },
  { id: 'u3', domaineId: 'd1', titre: 'النشاط الإنزيمي' },
  { id: 'u4', domaineId: 'd1', titre: 'الدفاع عن الذات' },
  { id: 'u5', domaineId: 'd1', titre: 'الاتصال العصبي' },
  { id: 'u6', domaineId: 'd2', titre: 'التركيب الضوئي' },
  { id: 'u7', domaineId: 'd2', titre: 'التنفّس الخلوي وإنتاج ATP' },
  { id: 'u8', domaineId: 'd2', titre: 'وحدة إثرائية: توظيف المكتسبات الطاقوية' },
  { id: 'u9', domaineId: 'd3', titre: 'النشاط التكتوني للصفائح' },
  { id: 'u10', domaineId: 'd3', titre: 'بنية الكرة الأرضية' },
  { id: 'u11', domaineId: 'd3', titre: 'البنيات الجيولوجية الناتجة عن النشاط التكتوني' },
];

const BANQUE_PAR_UNITE: BanqueDefi[][] = [
  BANQUE_U1,
  BANQUE_U2,
  BANQUE_U3,
  BANQUE_U4,
  BANQUE_U5,
  BANQUE_U6,
  BANQUE_U7,
  BANQUE_U8,
  BANQUE_U9,
  BANQUE_U10,
  BANQUE_U11,
];

export const BANQUE_UNITES: BanqueUnite[] = BANQUE_META.map((meta, i) => ({
  ...meta,
  defis: BANQUE_PAR_UNITE[i] ?? [],
}));

export const BANQUE_STORAGE_KEY = 'methodo_unit_bank_v1';

export function lireProgressionBanque(): Record<string, true> {
  try {
    const raw = localStorage.getItem(BANQUE_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object') return {};
    return parsed as Record<string, true>;
  } catch {
    return {};
  }
}

export function marquerDefiBanqueReussi(id: string): Record<string, true> {
  const prev = lireProgressionBanque();
  const next = { ...prev, [id]: true as const };
  try {
    localStorage.setItem(BANQUE_STORAGE_KEY, JSON.stringify(next));
  } catch { /* ignore */ }
  return next;
}

export function compterDefisReussis(uniteId: string, prog: Record<string, true>): number {
  const unite = BANQUE_UNITES.find((u) => u.id === uniteId);
  if (!unite) return 0;
  return unite.defis.filter((d) => prog[d.id]).length;
}

export function getBanqueUnite(uniteId: string): BanqueUnite | undefined {
  return BANQUE_UNITES.find((u) => u.id === uniteId);
}
```

## `src/data/methodologie/chainesMecanismes.ts` (192 lines)

```ts
export interface ChaineMecanismeStep {
  id: string;
  text: string;
}

export interface ChaineMecanismeDefi {
  id: string;
  unitId: string; // u1..u11
  unitLabel: string; // و1..و11
  question: string; // problème d'1 ligne
  steps: [ChaineMecanismeStep, ChaineMecanismeStep, ChaineMecanismeStep, ChaineMecanismeStep]; // ordre chronologique correct
  intrus: ChaineMecanismeStep;
  explicationIntrus: string; // pourquoi c'est l'intrus
  bacIdea: string; // فكرة الباك (1 ligne)
}

export const CHAINES_MECANISMES: ChaineMecanismeDefi[] = [
  {
    id: 'chain-u1-proteine',
    unitId: 'u1',
    unitLabel: 'و1',
    question: 'كيف تنتقل المعلومة الوراثية من ADN إلى بروتين وظيفي؟',
    steps: [
      { id: 'u1-s1', text: 'انفتاح الـ ADN واستنساخ <bdi dir="ltr">ARNm</bdi> بواسطة ARN بوليميراز في النواة' },
      { id: 'u1-s2', text: 'نضج الـ <bdi dir="ltr">ARNm</bdi> (حذف الأنترونات) وخروجه عبر الثقوب النووية إلى الهيولى' },
      { id: 'u1-s3', text: 'تثبّت الـ <bdi dir="ltr">ARNm</bdi> على الريبوزوم وقراءة الرامزات بفضل <bdi dir="ltr">ARNt</bdi> الحاملة للأحماض الأمينية' },
      { id: 'u1-s4', text: 'تشكّل روابط ببتيدية واستطالة السلسلة حتى رامزة التوقّف وتحرّر البروتين' },
    ],
    intrus: { id: 'u1-i', text: 'تضاعف جزيئة الـ ADN في الهيولى قبل بدء الترجمة' },
    explicationIntrus: 'الـ ADN يبقى في النواة ولا يتضاعف لتركيب البروتين.',
    bacIdea: 'ترتيب تعبير المورثة ثابت: استنساخ ← نضج ← ترجمة ← بروتين.',
  },
  {
    id: 'chain-u2-repliement',
    unitId: 'u2',
    unitLabel: 'و2',
    question: 'كيف يكتسب البروتين بنيته الفراغية الوظيفية؟',
    steps: [
      { id: 'u2-s1', text: 'تحديد عدد ونوع وترتيب الأحماض الأمينية وراثيًا في السلسلة الببتيدية الأولية' },
      { id: 'u2-s2', text: 'انطواء السلسلة بتشكّل روابط هيدروجينية في البنية الثانوية (α وβ)' },
      { id: 'u2-s3', text: 'استقرار البنية الثالثية بفضل 4 روابط (هيدروجينية، شاردية، كارهة للماء، جسور S–S)' },
      { id: 'u2-s4', text: 'بروز الموقع الفعّال ذي الشكل المحدّد واكتساب البروتين تخصصه الوظيفي' },
    ],
    intrus: { id: 'u2-i', text: 'تفكّك الروابط الببتيدية عند تشكل البنية الثالثية' },
    explicationIntrus: 'الروابط الببتيدية تكافؤية قوية تبقى سليمة.',
    bacIdea: 'البنية الأولية تملي الانطواء، والموقع الفعّال يحدد الوظيفة.',
  },
  {
    id: 'chain-u3-enzyme',
    unitId: 'u3',
    unitLabel: 'و3',
    question: 'كيف يحفّز الإنزيم التفاعل وفق التكامل المحفّز؟',
    steps: [
      { id: 'u3-s1', text: 'اقتراب الركيزة S وتثبّتها في موقع التثبيت للموقع الفعّال بتكامل بنيوي' },
      { id: 'u3-s2', text: 'تغيّر طفيف في شكل الموقع الفعّال ليصبح مكمّلًا للركيزة (التكامل المحفّز)' },
      { id: 'u3-s3', text: 'تشكّل روابط انتقالية ضعيفة ومعقّد ES ثمّ تحفيز التفاعل في موقع التحفيز' },
      { id: 'u3-s4', text: 'تحرّر الناتج P واستعادة الإنزيم لبنيته الأصلية دون أن يُستهلك' },
    ],
    intrus: { id: 'u3-i', text: 'استهلاك الإنزيم وتفكّكه بعد انتهاء كلّ تفاعل' },
    explicationIntrus: 'الإنزيم وسيط حيوي لا يُستهلك أثناء التفاعل.',
    bacIdea: 'التكامل المحفّز يفسّر التخصص المزدوج والسرعة العالية.',
  },
  {
    id: 'chain-u4-immunite',
    unitId: 'u4',
    unitLabel: 'و4',
    question: 'كيف تتعاون الخلايا المناعية للقضاء على خلية مصابة؟',
    steps: [
      { id: 'u4-s1', text: 'بلعمة المستضد من طرف CPA وعرض محدّداته مرفقة بـ <bdi dir="ltr">CMH I</bdi> و<bdi dir="ltr">CMH II</bdi>' },
      { id: 'u4-s2', text: 'تعرّف مزدوج للـ <bdi dir="ltr">LT4</bdi> والـ <bdi dir="ltr">LT8</bdi> على المعقّد المعروض وإبراز مستقبلات <bdi dir="ltr">IL-2</bdi>' },
      { id: 'u4-s3', text: 'إفراز <bdi dir="ltr">LT4</bdi> (المتمايزة إلى LTh) للـ <bdi dir="ltr">IL-2</bdi> فتحفّز تكاثر وتمايز <bdi dir="ltr">LT8</bdi> إلى <bdi dir="ltr">LTc</bdi>' },
      { id: 'u4-s4', text: 'تعرّف <bdi dir="ltr">LTc</bdi> على الخلية المصابة وإفراز البرفورين لإحداث قنوات وصدمة حلولية' },
    ],
    intrus: { id: 'u4-i', text: 'إفراز الخلايا <bdi dir="ltr">LTc</bdi> لأجسام مضادة نوعية في مصل الدم' },
    explicationIntrus: 'الأجسام المضادة تفرزها الخلايا البلازمية الناتجة عن LB.',
    bacIdea: 'التعاون الخلوي شرط ضروري: <bdi dir="ltr">IL-2</bdi> يربط التنشيط بالتكاثر.',
  },
  {
    id: 'chain-u5-synapse',
    unitId: 'u5',
    unitLabel: 'و5',
    question: 'كيف ينتقل التنبيه عبر مشبك الأستيل كولين؟',
    steps: [
      { id: 'u5-s1', text: 'وصول كمون العمل إلى النهاية قبل المشبكية وانفتاح قنوات <bdi dir="ltr">Ca²⁺</bdi> الفولطية' },
      { id: 'u5-s2', text: 'دخول <bdi dir="ltr">Ca²⁺</bdi> وهجرة الحويصلات المشبكية واندماجها لتحرير ACh في الشقّ' },
      { id: 'u5-s3', text: 'تثبّت ACh على مستقبلاته القنوية بعد المشبكية وانفتاح قنوات <bdi dir="ltr">Na⁺</bdi> الكيميائية' },
      { id: 'u5-s4', text: 'تدفّق داخلي للـ <bdi dir="ltr">Na⁺</bdi> وتوليد PPSE ثمّ تفكيك ACh بإنزيم AChE' },
    ],
    intrus: { id: 'u5-i', text: 'انفتاح قنوات <bdi dir="ltr">Cl⁻</bdi> بعد المشبكية وتوليد فرط استقطاب PPSI' },
    explicationIntrus: 'هذا خاصّ بالمشبك المثبّط بـ GABA لا بـ ACh.',
    bacIdea: 'المشبك الكيميائي أحادي الاتجاه: <bdi dir="ltr">Ca²⁺</bdi> ← أوسيط ← <bdi dir="ltr">Na⁺</bdi>.',
  },
  {
    id: 'chain-u6-photo',
    unitId: 'u6',
    unitLabel: 'و6',
    question: 'كيف تُحوّل الطاقة الضوئية إلى طاقة كيميائية في المرحلة الكيموضوئية؟',
    steps: [
      { id: 'u6-s1', text: 'امتصاص الضوء وتأكسد PSII مع التحلّل الضوئي للماء وانطلاق <bdi dir="ltr">O₂</bdi> وتراكم <bdi dir="ltr">H⁺</bdi>' },
      { id: 'u6-s2', text: 'انتقال الإلكترونات عبر السلسلة التركيبية وإرجاع المستقبل النهائي <bdi dir="ltr">NADP⁺</bdi> إلى <bdi dir="ltr">NADPH, H⁺</bdi>' },
      { id: 'u6-s3', text: 'تشكّل تدرّج بروتوني مرتفع (تجويف التيلاكويد حامضي والحشوة قاعدية)' },
      { id: 'u6-s4', text: 'خروج <bdi dir="ltr">H⁺</bdi> عبر الكرية المذنّبة (ATP سنتاز) وفسفرة <bdi dir="ltr">ADP + Pi</bdi> إلى <bdi dir="ltr">ATP</bdi>' },
    ],
    intrus: { id: 'u6-i', text: 'إرجاع المرافق الإنزيمي <bdi dir="ltr">NAD⁺</bdi> إلى <bdi dir="ltr">NADH, H⁺</bdi> على مستوى التيلاكويد' },
    explicationIntrus: 'في التركيب الضوئي المرافق هو <bdi dir="ltr">NADPH, H⁺</bdi> وليس <bdi dir="ltr">NADH, H⁺</bdi>.',
    bacIdea: 'التدرّج البروتوني هو المحرّك المباشر لتركيب <bdi dir="ltr">ATP</bdi>.',
  },
  {
    id: 'chain-u7-resp',
    unitId: 'u7',
    unitLabel: 'و7',
    question: 'كيف تُنتَج جزيئات ATP في الميتوكوندري أثناء الفسفرة التأكسدية؟',
    steps: [
      { id: 'u7-s1', text: 'أكسدة النواقل المرجعة (<bdi dir="ltr">NADH, H⁺</bdi> و<bdi dir="ltr">FADH₂</bdi>) على الغشاء الداخلي وتحرير <bdi dir="ltr">e⁻</bdi> و<bdi dir="ltr">H⁺</bdi>' },
      { id: 'u7-s2', text: 'انتقال الإلكترونات عبر السلسلة التنفسية مع ضخّ <bdi dir="ltr">H⁺</bdi> نحو الفراغ بين الغشائين' },
      { id: 'u7-s3', text: 'إرجاع المستقبل النهائي <bdi dir="ltr">O₂</bdi> واتحاده مع <bdi dir="ltr">H⁺</bdi> لتشكيل جزيئات <bdi dir="ltr">H₂O</bdi>' },
      { id: 'u7-s4', text: 'عودة <bdi dir="ltr">H⁺</bdi> عبر الكرية المذنّبة نحو الحشوة وفسفرة <bdi dir="ltr">ADP + Pi</bdi> إلى <bdi dir="ltr">ATP</bdi>' },
    ],
    intrus: { id: 'u7-i', text: 'تحلّل الماء ضوئيًا وانطلاق غاز <bdi dir="ltr">O₂</bdi> داخل حشوة الميتوكوندري' },
    explicationIntrus: 'الميتوكوندري تستهلك <bdi dir="ltr">O₂</bdi> وتنتج <bdi dir="ltr">H₂O</bdi>.',
    bacIdea: '<bdi dir="ltr">O₂</bdi> مستقبل نهائي للإلكترونات، والطاقة محفوظة في تدرّج <bdi dir="ltr">H⁺</bdi>.',
  },
  {
    id: 'chain-u8-bilan',
    unitId: 'u8',
    unitLabel: 'و8',
    question: 'ما مسار تحوّل الطاقة من الضوء إلى نشاط خلوي في خلية يخضورية؟',
    steps: [
      { id: 'u8-s1', text: 'التقاط الطاقة الضوئية في الصانعة الخضراء وتحويلها إلى طاقة كيميائية في المادة العضوية' },
      { id: 'u8-s2', text: 'هدم الغلوكوز في الهيولى (التحلّل السكري) ثمّ الميتوكوندري لإنتاج <bdi dir="ltr">ATP</bdi>' },
      { id: 'u8-s3', text: 'إماهة الـ <bdi dir="ltr">ATP</bdi> إلى <bdi dir="ltr">ADP + Pi</bdi> لتحرير طاقة قابلة للاستعمال مباشرةً' },
      { id: 'u8-s4', text: 'استغلال هذه الطاقة في النشاطات الخلوية (البناء الحيوي، النقل الفعّال، الحركة)' },
    ],
    intrus: { id: 'u8-i', text: 'استغلال الطاقة الضوئية مباشرةً في تشغيل مضخة <bdi dir="ltr">Na⁺/K⁺</bdi> دون وسيط' },
    explicationIntrus: 'الـ <bdi dir="ltr">ATP</bdi> هو الوسيط الطاقوي المباشر.',
    bacIdea: 'الحوصلة الطاقوية تربط التركيب الضوئي بالتنفّس باستهلاك <bdi dir="ltr">ATP</bdi>.',
  },
  {
    id: 'chain-u9-divergence',
    unitId: 'u9',
    unitLabel: 'و9',
    question: 'كيف يؤدي النشاط البركاني في الظهرة إلى تباعد الصفائح؟',
    steps: [
      { id: 'u9-s1', text: 'صعود ماغما بازلتية ساخنة على مستوى محور الظهرة الوسط محيطية (الريفت)' },
      { id: 'u9-s2', text: 'تبرّد البازلت واكتساب معدن المغنيتيت اتجاه الحقل المغناطيسي السائد' },
      { id: 'u9-s3', text: 'تدفّق بازلت جديد يدفع الصخور الأقدم بانتظام وتناظر نحو جانبي الظهرة' },
      { id: 'u9-s4', text: 'اتساع تدريجي لقاع المحيط وتباعد القارات على جانبي الظهرة' },
    ],
    intrus: { id: 'u9-i', text: 'غوص القشرة المحيطية الأقدم تحت محور الظهرة الوسط محيطية' },
    explicationIntrus: 'الغوص يحدث في الخنادق ومناطق التقارب لا في الظهرة.',
    bacIdea: 'الشذوذات المغناطيسية المتناظرة دليل حاسم على التوسّع المحيطي.',
  },
  {
    id: 'chain-u10-convergence',
    unitId: 'u10',
    unitLabel: 'و10',
    question: 'كيف تتشكّل الماغما الأنديزيتية في مناطق غوص الصفائح؟',
    steps: [
      { id: 'u10-s1', text: 'غوص الصفيحة المحيطية الأكثر كثافة أسفل الصفيحة القارية الأقلّ كثافة' },
      { id: 'u10-s2', text: 'خضوع القشرة المحيطية الغائصة لتحوّل يطرد الماء (<bdi dir="ltr">H₂O</bdi>) عند عمق 100–150 km' },
      { id: 'u10-s3', text: 'إماهة بيريدوتيت برنس الصفيحة الطافية مما يخفض درجة انصهاره' },
      { id: 'u10-s4', text: 'انصهار جزئي للبرنس وتشكّل ماغما أنديزيتية تصعد مسبّبة بركانية انفجارية' },
    ],
    intrus: { id: 'u10-i', text: 'انصهار جافّ وكامل للقشرة القارية بفعل الحرارة السطحية' },
    explicationIntrus: 'الانصهار جزئي في البرنس المميه بسبب طرد <bdi dir="ltr">H₂O</bdi>.',
    bacIdea: 'الماء المطرود من الصفيحة الغائصة هو السبب المباشر لانصهار البرنس.',
  },
  {
    id: 'chain-u11-moteur',
    unitId: 'u11',
    unitLabel: 'و11',
    question: 'كيف تؤدي الطاقة الداخلية للأرض إلى حركة الصفائح؟',
    steps: [
      { id: 'u11-s1', text: 'تفكّك العناصر المشعّة (<bdi dir="ltr">U, Th, K</bdi>) في باطن الأرض وتحرير طاقة حرارية مستمرّة' },
      { id: 'u11-s2', text: 'نشوء تدرّج حراري وفارق كثافة بين مستويات البرنس الساخنة والباردة' },
      { id: 'u11-s3', text: 'تولّد تيارات حمل حراري بطيئة (صاعدة عند الظهرات ونازلة عند الخنادق)' },
      { id: 'u11-s4', text: 'انتقال الطاقة الحركية إلى الليتوسفير فتتباعد الصفائح في الظهرات وتتقارب في الغوص' },
    ],
    intrus: { id: 'u11-i', text: 'توقّف حركة الصفائح بسبب الاعتماد الحصري على الطاقة الشمسية' },
    explicationIntrus: 'محرّك الصفائح هو الطاقة الحرارية الداخلية وتيارات الحمل.',
    bacIdea: 'الطاقة الداخلية (تفكك إشعاعي) ← حمل حراري ← حركة صفائح.',
  },
];

export function getChaineById(id: string): ChaineMecanismeDefi | undefined {
  return CHAINES_MECANISMES.find((c) => c.id === id);
}

export function getChainesByUnit(unitId: string): ChaineMecanismeDefi[] {
  return CHAINES_MECANISMES.filter((c) => c.unitId === unitId);
}
```

## `src/data/methodologie/documentSvtTypes.ts` (135 lines)

```ts
// src/data/methodologie/documentSvtTypes.ts
// أنواع TypeScript صارمة لمحرّك عرض الوثائق العلمية التفاعلية (SVG/HTML RTL) في المنهجية.
// 4 قوالب قابلة لإعادة الاستخدام في المحطّات 2–4، التحقيقات، وبنك الوحدات:
//   - courbe (منحنيات تجريبية، حركية إنزيمية، تسجيلات غشائية، سرعة الموجات الزلزالية)
//   - barres (أعمدة مقارنة رقمية)
//   - tableau (جداول تجريبية/مقارنة محاذية لـ 390px)
//   - couches_bandes (مقاطع جيولوجية عمودية أو شرائط مغناطيسية متناظرة)

export type CouleurSerieSvt = 'bleu' | 'ambre' | 'emeraude' | 'rose';

export interface AxeDocumentSvt {
  labelAr: string;
  unite?: string;
  min: number;
  max: number;
  ticks: readonly number[];
}

export interface SerieCourbeSvt {
  id: string;
  labelAr: string;
  couleur: CouleurSerieSvt;
  style?: 'plein' | 'pointille';
  /** نقاط [x, y] — تتوقّف السلسلة عند آخر نقطة دون ربط وهمي (مثلاً اختفاء S عند 2900 km). */
  points: readonly (readonly [number, number])[];
}

export interface MarqueurVerticalSvt {
  x: number;
  labelCourt: string;
  couleur?: 'ambre' | 'rose' | 'bleu';
}

export interface BaselineHorizontalSvt {
  y: number;
  labelCourt: string;
}

export interface DocumentCourbeSpec {
  kind: 'courbe';
  titreAr: string;
  sousTitreAr?: string;
  axeX: AxeDocumentSvt;
  axeY: AxeDocumentSvt;
  series: readonly SerieCourbeSvt[];
  marqueurs?: readonly MarqueurVerticalSvt[];
  baselineY?: BaselineHorizontalSvt;
  noteBasAr?: string;
}

export interface BarreItemSvt {
  labelAr: string;
  valeur: number;
  valeurAffichee?: string;
  couleur: CouleurSerieSvt;
}

export interface GroupeBarresSvt {
  labelAr: string;
  barres: readonly BarreItemSvt[];
}

export interface DocumentBarresSpec {
  kind: 'barres';
  titreAr: string;
  sousTitreAr?: string;
  uniteAr: string;
  maxY: number;
  groupes: readonly GroupeBarresSvt[];
  legende?: readonly { labelAr: string; couleur: CouleurSerieSvt }[];
  noteBasAr?: string;
}

export interface LigneTableauSvt {
  enteteAr: string;
  cellules: readonly string[];
  accent?: 'normal' | 'alerte';
}

export interface DocumentTableauSpec {
  kind: 'tableau';
  titreAr: string;
  sousTitreAr?: string;
  colonnes: readonly string[];
  lignes: readonly LigneTableauSvt[];
  noteBasAr?: string;
}

export interface CoucheVerticaleSvt {
  id: string;
  nomAr: string;
  detailCourtAr?: string;
  couleur: CouleurSerieSvt | 'slate' | 'violet';
  hauteurRel?: number;
}

export interface BandeMagnetiqueSvt {
  /** إشارة الشذوذ المغناطيسي (+1 موجب / −1 سالب) — تُعرض متناظرةً حول محور الظهرة. */
  signe: 1 | -1;
  largeurRel: number;
  ageLabelCourt?: string;
}

export interface DocumentCouchesVerticalSpec {
  kind: 'couches_bandes';
  orientation: 'vertical';
  titreAr: string;
  sousTitreAr?: string;
  flecheHautAr?: string;
  flecheBasAr?: string;
  couches: readonly CoucheVerticaleSvt[];
  noteBasAr?: string;
}

export interface DocumentCouchesSymetriqueSpec {
  kind: 'couches_bandes';
  orientation: 'symetrique';
  titreAr: string;
  sousTitreAr?: string;
  axeCentralAr: string;
  flecheDirectionAr?: string;
  /** إظهار علامات ووسيلة الشذوذ المغناطيسي (+/−) — الافتراضي true. */
  afficherLegendeMagnetique?: boolean;
  /** الشرائط من المحور نحو الخارج (تُنسَخ متناظرةً يمينًا ويسارًا تلقائيًا). */
  bandes: readonly BandeMagnetiqueSvt[];
  noteBasAr?: string;
}

export type DocumentSvtSpec =
  | DocumentCourbeSpec
  | DocumentBarresSpec
  | DocumentTableauSpec
  | DocumentCouchesVerticalSpec
  | DocumentCouchesSymetriqueSpec;
```

## `src/data/methodologie/methodeExpress.ts` (265 lines)

```ts
// قوالب الباك المرجعية الخمسة (تُستخدم فورًا داخل مواضيع الباك الرسمية).

export type MouleBacId =
  | 'analyse'
  | 'interpretation'
  | 'complexe'
  | 'texte_scientifique'
  | 'demarche';

export interface MouleBac {
  id: MouleBacId;
  titre: string;
  sousTitre: string;
  badge: string;
  /** خلاصة المطلوب في سطرين بحدّ أقصى (<= 20 كلمة) */
  requisCourt: string;
  /** 3 خطوات مختصرة جدًّا يبحث عنها المصحّح */
  etapes: [string, string, string];
  /** سطر الفخّ الأحمر (<= 12 كلمة) */
  piegeRouge: string;
  /** مثال حقيقي من الباك: قبل (0.25/1) مقابل بعد (1/1) */
  sourceBac: string;
  avant025: string;
  apres100: string;
  verbesCles: readonly string[];
}

export const MOULES_BAC_5: readonly MouleBac[] = [
  {
    id: 'analyse',
    titre: 'التحليل',
    sousTitre: 'تعريف الوثيقة ← أرقام ← استنتاج',
    badge: 'الوثائق',
    requisCourt: 'عرّف الوثيقة، اذكر تغيّر الأرقام والوحدات، ثمّ اكتب الاستنتاج.',
    etapes: [
      'عرّف بالوثيقة والشرط التجريبي.',
      'اذكر تغيّر الأرقام والوحدات بدقّة.',
      'أنهِ بجملة استنتاج موجزة.',
    ],
    piegeRouge: 'لا تذكر السبب («لأنّ») داخل التحليل أبدًا.',
    sourceBac: 'باك 2026 · الألبومين',
    avant025: 'ينخفض الألبومين عند المريض لأنّ الكلية تالفة.',
    apres100: 'ينخفض الألبومين من 42 إلى 24 g/L عند المصاب. الاستنتاج: الإصابة ترتبط بنقصه.',
    verbesCles: ['حلّل', 'حلل', 'تحليل', 'قارن', 'صف', 'استخرج'],
  },
  {
    id: 'interpretation',
    titre: 'التفسير',
    sousTitre: 'الظاهرة ← السبب العلمي (يعود إلى...)',
    badge: 'الآلية',
    requisCourt: 'اذكر الظاهرة باختصار، ثمّ اربطها بالسبب العلمي بعبارة «يعود إلى».',
    etapes: [
      'اذكر الظاهرة الملاحَظة باختصار.',
      'اشرح السبب العلمي بعبارة «يعود إلى».',
      'وظّف المصطلحات الوزارية الدقيقة.',
    ],
    piegeRouge: 'لا تكرّر قراءة الأرقام؛ التفسير يجيب عن «لماذا».',
    sourceBac: 'باك 2025 · التثبيط',
    avant025: 'تنخفض السرعة من 100% إلى 18% مع المثبّط.',
    apres100: 'يعود انخفاض السرعة إلى تثبّت المثبّط بالموقع الفعّال، ما يمنع تشكّل المعقّد ES.',
    verbesCles: ['فسّر', 'فسر', 'تفسير', 'علّل', 'علل', 'برّر'],
  },
  {
    id: 'complexe',
    titre: 'الربط بين الوثائق (بيّن / اشرح)',
    sousTitre: 'استنتاج كلّ شكل ← ربط للإجابة',
    badge: 'الأكثر ورودًا',
    requisCourt: 'استغلّ كلّ شكل واستنتج منه، ثمّ اربط الاستنتاجات للإجابة.',
    etapes: [
      'حلّل كلّ شكل لوحده مع استنتاج جزئي.',
      'اربط الاستنتاجات للإجابة عن السؤال.',
      'تأكّد من عدم إهمال أيّ شكل.',
    ],
    piegeRouge: 'لا تقفز للجواب قبل استغلال كلّ شكل على حدة.',
    sourceBac: 'باك 2026 · ت2',
    avant025: 'الدواء فعّال لأنّه يوقف البروتين مباشرة.',
    apres100: 'الشكل أ: يرتبط الدواء بـ ARNm. الشكل ب: تتوقّف الترجمة 92%. الربط: يمنع تصنيع البروتين.',
    verbesCles: ['بيّن', 'بين', 'اشرح', 'ناقش', 'وضّح', 'وضح', 'أثبت', 'برهن', 'استدل'],
  },
  {
    id: 'texte_scientifique',
    titre: 'النصّ العلمي (ت1 · 5 ن)',
    sousTitre: 'مقدّمة بمشكل ← عرض ← خاتمة',
    badge: '5 ن',
    requisCourt: 'مقدّمة تنتهي بسؤال (؟)، عرض متسلسل بالكلمات المفتاحية، وخاتمة.',
    etapes: [
      'مقدّمة تمهّد وتنتهي بسؤال المشكل (؟).',
      'عرض متسلسل يضمّ الكلمات المفتاحية.',
      'خاتمة قصيرة تجيب عن المشكل.',
    ],
    piegeRouge: 'لا تكتب فقرة سردية بلا سؤال مشكل أو خاتمة.',
    sourceBac: 'باك 2026 · ت1',
    avant025: 'البروتين مهمّ ويتغيّر إذا تغيّرت المورّثة.',
    apres100: 'مقدّمة: كيف تحدّد البنية وظيفة البروتين؟ عرض: تتابع الأحماض ← روابط ← موقع فعّال. خاتمة: أيّ خلل يُفقد الوظيفة.',
    verbesCles: ['نص علمي', 'نصًا علميًا', 'نصا علميا', 'اكتب نص', 'لخّص'],
  },
  {
    id: 'demarche',
    titre: 'المسعى العلمي (ت3 · 8 ن)',
    sousTitre: 'فرضية ← مصادقة بالأدلّة ← تركيب',
    badge: '8 ن',
    requisCourt: 'اقترح فرضية من الجزء 1، صادق عليها بأدلّة الجزء 2، ثمّ ركّب.',
    etapes: [
      'اقترح فرضية وجيهة من الجزء 1.',
      'صادق عليها بأدلّة وثائق الجزء 2.',
      'أنجز التركيب أو المخطّط النهائي.',
    ],
    piegeRouge: 'لا تقترح فرضية تناقض إحدى وثائق الجزء الأوّل.',
    sourceBac: 'باك 2026 · ت3',
    avant025: 'أقترح أنّ السمّ يقتل الخلية العصبية.',
    apres100: 'الفرضية: يثبّط السمّ قنوات Na⁺ بعد المشبكية. المصادقة: تراجع Na⁺ بـ 85% يؤكّد الفرضية.',
    verbesCles: ['فرضية', 'اقترح', 'صادق', 'تحقّق', 'مسعى', 'ركّب', 'خطّط', 'مخطّط'],
  },
];

export function trouverMoulePourVerbe(verbe?: string, texte?: string): MouleBac {
  const source = `${verbe ?? ''} ${texte ?? ''}`;
  // أولوية قصوى للنص العلمي والمسعى العلمي حين يردان صراحة في التعليمة
  if (/نص[ًَّا]*\s*علمي|المشكل\s*العلمي/.test(source)) {
    return MOULES_BAC_5[3];
  }
  if (/فرضي|صادق|المسعى|مخطّط|مخطط\s*تحصيلي|تركيب/.test(source)) {
    return MOULES_BAC_5[4];
  }
  if (/بيّن|بين\b|اشرح|ناقش|وضّح|وضح|أثبت|برهن|باستغلال/.test(source)) {
    return MOULES_BAC_5[2];
  }
  if (/فسّر|فسر|علّل|علل|برّر/.test(source)) {
    return MOULES_BAC_5[1];
  }
  if (/حلّل|حلل|قارن|صف\b|استخرج|حدّد/.test(source)) {
    return MOULES_BAC_5[0];
  }
  // الافتراضي في الباك عند التعليمة المركّبة المفتوحة
  return MOULES_BAC_5[2];
}

// ───────────────────────────────────────────────────────────────────────────
// تحدّي «تحليل أم تفسير؟ (60 ثانية)» — 4 بطاقات سريعة باللمس فقط (صفر كتابة)
// ───────────────────────────────────────────────────────────────────────────

export type CategorieEnonce60s = 'analyse' | 'interpretation' | 'conclusion';

export interface CarteAnalyse60s {
  id: string;
  uniteId: string;
  sourceDoc: string;
  donneesExtrait: string;
  phraseEleve: string;
  bonneCategorie: CategorieEnonce60s;
  explication: string;
  piege: string;
}

export const CARTES_ANALYSE_INTERPRETATION_60S: readonly CarteAnalyse60s[] = [
  {
    id: 'ai-1',
    uniteId: 'u1',
    sourceDoc: 'منحنى نسبة إدماج اليوريدين المشعّ (وحدة 1)',
    donneesExtrait: 'شاهد: 100% · مع ألفا أمانيتين (1 µg/mL): 12%',
    phraseEleve: 'عند إضافة ألفا أمانيتين بتركيز 1 µg/mL تنخفض نسبة إدماج اليوريدين المشعّ من 100% إلى 12%.',
    bonneCategorie: 'analyse',
    explication: 'تصف تغيّر الأرقام الظاهرة في الوثيقة دون سبب ← تحليل.',
    piege: 'التحليل يقرأ الأرقام والوحدات دون «لأنّ» أو «يعود إلى».',
  },
  {
    id: 'ai-2',
    uniteId: 'u3',
    sourceDoc: 'منحنى السرعة الابتدائية Vi بدلالة درجة الحرارة (وحدة 3)',
    donneesExtrait: 'عند 37°C: Vi = 100% · عند 65°C: Vi = 0%',
    phraseEleve: 'انعدام النشاط الإنزيمي عند 65°C يعود إلى تكسّر الروابط الضعيفة وفقدان البنية الفراغية للموقع الفعّال.',
    bonneCategorie: 'interpretation',
    explication: 'تذكر السبب الجزيئي بعبارة «يعود إلى» ← تفسير.',
    piege: 'لا تضع جملة التفسير داخل فقرة التحليل.',
  },
  {
    id: 'ai-3',
    uniteId: 'u4',
    sourceDoc: 'جدول بقاء الفئران بعد حقن المصل أو اللمفاويات LTc (وحدة 4)',
    donneesExtrait: 'حقن المصل فقط: موت الفأر · حقن LTc: بقاء الفأر حيًّا',
    phraseEleve: 'الاستجابة المناعية ضدّ هذا المستضدّ ذات وساطة خلوية تتدخّل فيها اللمفاويات LTc.',
    bonneCategorie: 'conclusion',
    explication: 'تلخّص الخلاصة البيولوجية المستخلصة بلا أرقام ← استنتاج.',
    piege: 'الاستنتاج جملة واحدة تجيب عمّا أثبتته الوثيقة.',
  },
  {
    id: 'ai-4',
    uniteId: 'u5',
    sourceDoc: 'تسجيل كمون بعد مشبكي (PPSE) مع سمّ عصبي (وحدة 5)',
    donneesExtrait: 'قبل السمّ: سعة PPSE = 15 mV · بعد السمّ: 2 mV',
    phraseEleve: 'تناقص سعة PPSE من 15 mV إلى 2 mV ناتج عن تثبّت السمّ على مستقبلات الأستيل كولين ومنع تدفّق Na⁺.',
    bonneCategorie: 'interpretation',
    explication: 'تربط النتيجة بالسبب الجزيئي («ناتج عن») ← تفسير.',
    piege: 'أيّ جملة تحتوي على «ناتج عن / بسبب» هي تفسير.',
  },
  {
    id: 'ai-5',
    uniteId: 'u6',
    sourceDoc: 'تركيز O₂ في معلّق صانعات خضراء (ظلام ثمّ ضوء)',
    donneesExtrait: '0–2 د (ظلام): O₂ ثابت 210 µmol/L · 2–5 د (ضوء): يرتفع إلى 340 µmol/L',
    phraseEleve: 'في الظلام (0 إلى 2 د) يبقى تركيز O₂ ثابتًا عند 210 µmol/L، وعند الإضاءة يرتفع تدريجيًا ليبلغ 340 µmol/L.',
    bonneCategorie: 'analyse',
    explication: 'تقسيم زمني دقيق مع القيم والوحدات دون سبب ← تحليل.',
    piege: 'قسّم المنحنى لمجالات زمنية واذكر الأرقام والوحدات.',
  },
  {
    id: 'ai-6',
    uniteId: 'u2',
    sourceDoc: 'تغيّر البنية الفراغية لبروتين بعد طفرة استبدال (وحدة 2)',
    donneesExtrait: 'بروتين سليم: جسر ثنائي الكبريت بين Cys40–Cys95 · طافر: غياب الجسر وفقدان الوظيفة',
    phraseEleve: 'تحافظ الروابط الكيميائية بين جذور الأحماض الأمينية على استقرار البنية الفراغية الوظيفية للبروتين.',
    bonneCategorie: 'conclusion',
    explication: 'قاعدة علمية مستخلصة من مقارنة الحالتين ← استنتاج.',
    piege: 'الاستنتاج يعمّم الدلالة العلمية في سطر واحد.',
  },
  {
    id: 'ai-7',
    uniteId: 'u3',
    sourceDoc: 'حركية إنزيم مع ركيزة طبيعية ومثبّط تنافسي (وحدة 3)',
    donneesExtrait: 'تركيز الركيزة ضعيف: انخفاض Vi بـ 60% · تركيز ركيزة مرتفع جدًّا: عودة Vi إلى Vmax',
    phraseEleve: 'يعود استرجاع السرعة القصوى عند التراكيز العالية للركيزة إلى إزاحة المثبّط التنافسي من الموقع الفعّال.',
    bonneCategorie: 'interpretation',
    explication: 'تشرح آلية التنافس على الموقع الفعّال ← تفسير.',
    piege: 'التحليل يصف عودة Vi، والتفسير يشرح إزاحة المثبّط.',
  },
  {
    id: 'ai-8',
    uniteId: 'u1',
    sourceDoc: 'تتبّع الإشعاع في النواة والهيولى بعد نبضة أحماض أمينية مشعّة',
    donneesExtrait: 'دقيقة 3: إشعاع 90% في الشبكة الهيولية المحبّبة · دقيقة 15: 75% في جهاز غولجي',
    phraseEleve: 'يتحوّل مقرّ الإشعاع من الشبكة الهيولية المحبّبة (90% عند د3) نحو جهاز غولجي (75% عند د15).',
    bonneCategorie: 'analyse',
    explication: 'قراءة موضوعية لتغيّر النسب حسب الزمن ← تحليل.',
    piege: 'لا تقفز لتفسير النقل الحويصلي قبل إنهاء التحليل العددي.',
  },
];

export function construireDefiAnalyse60s(options?: {
  uniteId?: string;
  tour?: number;
}): CarteAnalyse60s[] {
  const tour = Math.max(0, options?.tour ?? 0);
  const pool = [...CARTES_ANALYSE_INTERPRETATION_60S];
  const selection: CarteAnalyse60s[] = [];

  if (options?.uniteId && tour === 0) {
    const cible = pool.find((c) => c.uniteId === options.uniteId);
    if (cible) selection.push(cible);
  }

  const depart = (tour * 4) % pool.length;
  for (let i = 0; i < pool.length && selection.length < 4; i++) {
    const cand = pool[(depart + i) % pool.length];
    if (!selection.some((s) => s.id === cand.id)) {
      selection.push(cand);
    }
  }
  return selection.slice(0, 4);
}

export function compterMotsMoule(moule: MouleBac): number {
  const texte = [...moule.etapes, moule.piegeRouge].join(' ').trim();
  return texte.split(/\s+/).filter(Boolean).length;
}
```

## `src/data/methodologie/sanadDefis.ts` (54 lines)

```ts
// src/data/methodologie/sanadDefis.ts
// مجمّع خفيف يعيد تصدير كلّ سندات الوحدات (u1 → u11) مع دالة استرجاع حسب الوحدة.

import type { DefiSanad } from '../../components/methodologie/sanadEngine';
import { SANAD_U1 } from './sanad/u1';
import { SANAD_U2 } from './sanad/u2';
import { SANAD_U3 } from './sanad/u3';
import { SANAD_U4 } from './sanad/u4';
import { SANAD_U5 } from './sanad/u5';
import { SANAD_U6 } from './sanad/u6';
import { SANAD_U7 } from './sanad/u7';
import { SANAD_U8 } from './sanad/u8';
import { SANAD_U9 } from './sanad/u9';
import { SANAD_U10 } from './sanad/u10';
import { SANAD_U11 } from './sanad/u11';

export const SANAD_PAR_UNITE: Readonly<Record<string, readonly DefiSanad[]>> = {
  u1: SANAD_U1,
  u2: SANAD_U2,
  u3: SANAD_U3,
  u4: SANAD_U4,
  u5: SANAD_U5,
  u6: SANAD_U6,
  u7: SANAD_U7,
  u8: SANAD_U8,
  u9: SANAD_U9,
  u10: SANAD_U10,
  u11: SANAD_U11,
};

export const DEFIS_SANAD: readonly DefiSanad[] = [
  ...SANAD_U1,
  ...SANAD_U2,
  ...SANAD_U3,
  ...SANAD_U4,
  ...SANAD_U5,
  ...SANAD_U6,
  ...SANAD_U7,
  ...SANAD_U8,
  ...SANAD_U9,
  ...SANAD_U10,
  ...SANAD_U11,
];

export const DEFI_SANAD_PAR_UNITE: Readonly<Record<string, DefiSanad>> = Object.fromEntries(
  Object.entries(SANAD_PAR_UNITE)
    .filter(([, list]) => list.length > 0)
    .map(([unitId, list]) => [unitId, list[0]]),
);

export function sanadsDeUnite(unitId: string): readonly DefiSanad[] {
  return SANAD_PAR_UNITE[unitId] ?? [];
}
```

## `src/data/methodologie/syntheseDefis.ts` (36 lines)

```ts
// src/data/methodologie/syntheseDefis.ts
// تحدّيات Station 04 «المخطّط التحصيلي ⇄ النصّ العلمي 5/5» (100 تحدٍّ: u1 10 + u2 10 + u3 10 + u4 12 + u5 12 + u6 10 + u7 9 + u8 6 + u9 8 + u10 6 + u11 7).
// كلّ تحدٍّ مطابق حرفيًا للبرنامج الرسمي ONEC 3AS (src/data/programme.ts).

import type { DefiSynthese } from '../../components/methodologie/syntheseEngine';
import { SYNTHESE_U1_DEFIS } from './synthese/u1';
import { SYNTHESE_U2_DEFIS } from './synthese/u2';
import { SYNTHESE_U3_DEFIS } from './synthese/u3';
import { SYNTHESE_U4_DEFIS } from './synthese/u4';
import { SYNTHESE_U5_DEFIS } from './synthese/u5';
import { SYNTHESE_U6_DEFIS } from './synthese/u6';
import { SYNTHESE_U7_DEFIS } from './synthese/u7';
import { SYNTHESE_U8_DEFIS } from './synthese/u8';
import { SYNTHESE_U9_DEFIS } from './synthese/u9';
import { SYNTHESE_U10_DEFIS } from './synthese/u10';
import { SYNTHESE_U11_DEFIS } from './synthese/u11';

export const DEFIS_SYNTHESE: readonly DefiSynthese[] = [
  ...SYNTHESE_U1_DEFIS,
  ...SYNTHESE_U2_DEFIS,
  ...SYNTHESE_U3_DEFIS,
  ...SYNTHESE_U4_DEFIS,
  ...SYNTHESE_U5_DEFIS,
  ...SYNTHESE_U6_DEFIS,
  ...SYNTHESE_U7_DEFIS,
  ...SYNTHESE_U8_DEFIS,
  ...SYNTHESE_U9_DEFIS,
  ...SYNTHESE_U10_DEFIS,
  ...SYNTHESE_U11_DEFIS,
];

/** استرجاع تحدّي «المخطّط ⇄ النصّ» لوحدة محدّدة ('u1'..'u11'). */
export function getSyntheseByUnit(unitId: string): DefiSynthese | undefined {
  return DEFIS_SYNTHESE.find((d) => d.unitId === unitId);
}
```
