// الورشة 3 (الخطوة 3 على الورقة): استوديو النص العلمي — المسوّدة ← شطب الدخلاء ← ترتيب العرض بالروابط ← المشكل ← ورقة الإجابة
// مستوحى من ص 21–26 في كتاب أ. كتفي شريف زينة: «النص العلمي لا يُحفظ بل يُنتقى ويُرتّب منطقيًا».

import { useState } from 'react';
import CompagnonMoustakchif from './CompagnonMoustakchif';
import {
  CAS_STUDIO_TEXTE,
  evaluerTriBrouillon,
  type ChoixProblematique,
  type IdeeBrouillon,
} from '../../data/methodologie/kitfiPro';
import {
  verifierEquilibreNormalAnormal,
  type EtatMoustakchif,
  type IdeeBacSauvee,
  type ModeMoustakchif,
} from '../../data/methodologie/moustakchifMethodo';
import { nb } from '../../utils/dates';
import { sonClic, sonFaux, sonJuste } from '../../utils/son';

const LTR_FLEX = { direction: 'ltr' } as const;

function RatioLtr({ a, b }: { a: number; b: number }) {
  return (
    <span dir="ltr" style={LTR_FLEX} className="tnum inline-flex flex-row items-center gap-1">
      <span>{nb(a)}</span>
      <span>/</span>
      <span>{nb(b)}</span>
    </span>
  );
}

const CONNECTEURS_LOGIQUES = ['ثمّ', 'وبالتالي', 'مما يؤدّي إلى', 'بعد ذلك'];

/** خلط حتمي للأفكار الصحيحة حتى لا تظهر مرتّبة مسبقًا أمام التلميذ */
function melangerIdeesDeterministe(idees: IdeeBrouillon[]): string[] {
  const valides = idees
    .filter((i) => !i.estIntrus)
    .sort((a, b) => (a.ordreDeveloppement ?? 99) - (b.ordreDeveloppement ?? 99))
    .map((i) => i.id);
  if (valides.length <= 2) return [...valides].reverse();
  // تبديل واضح يضمن أنّ الترتيب الابتدائي غير صحيح في كل الحالات
  return [valides[2], valides[0], valides[3] ?? valides[1], ...(valides.length >= 4 ? [valides[1]] : [])].filter(
    (v, idx, arr) => Boolean(v) && arr.indexOf(v) === idx,
  );
}

interface Props {
  reussis: string[];
  onReussi: (id: string) => void;
  onEtapeSuivante?: () => void;
  onSauverIdee?: (idee: Omit<IdeeBacSauvee, 'creeLe'>) => void;
  modeMoustakchif?: ModeMoustakchif;
  onChangerModeMoustakchif?: (m: ModeMoustakchif) => void;
}

export default function AtelierStudioTexte({
  reussis,
  onReussi,
  onEtapeSuivante,
  onSauverIdee,
  modeMoustakchif = 'guided',
  onChangerModeMoustakchif,
}: Props) {
  const [index, setIndex] = useState(0);
  const [idsSupprimes, setIdsSupprimes] = useState<string[]>([]);
  const [dernierClickInfo, setDernierClickInfo] = useState<{ ok: boolean; texte: string } | null>(
    null,
  );
  const [ordreEleve, setOrdreEleve] = useState<string[]>(() =>
    melangerIdeesDeterministe(CAS_STUDIO_TEXTE[0].ideesBrouillon),
  );
  const [connecteursChoisis, setConnecteursChoisis] = useState<Record<number, string>>({
    0: 'ثمّ',
    1: 'بعد ذلك',
    2: 'وبالتالي',
  });
  const [ordreVerifie, setOrdreVerifie] = useState<'ok' | 'faux' | null>(null);
  const [probChoisie, setProbChoisie] = useState<string | null>(null);
  const [modeVoix, setModeVoix] = useState<'darja' | 'papier'>('darja');

  const cas = CAS_STUDIO_TEXTE[index];
  const tri = evaluerTriBrouillon(cas, idsSupprimes);
  const estDejaReussi = reussis.includes(cas.id);

  const ideesDeveloppementModele = cas.ideesBrouillon
    .filter((i) => !i.estIntrus)
    .sort((a, b) => (a.ordreDeveloppement ?? 99) - (b.ordreDeveloppement ?? 99));

  const ordreAttenduIds = ideesDeveloppementModele.map((i) => i.id);
  const objetProb = cas.problematiques.find((p) => p.id === probChoisie) ?? null;
  const ordreValide = ordreVerifie === 'ok';
  const feuillePrete = tri.pretPourRedaction && ordreValide && Boolean(objetProb?.estCorrect);

  function changerCas(nouvelIndex: number) {
    sonClic();
    setIndex(nouvelIndex);
    setIdsSupprimes([]);
    setDernierClickInfo(null);
    setOrdreEleve(melangerIdeesDeterministe(CAS_STUDIO_TEXTE[nouvelIndex].ideesBrouillon));
    setConnecteursChoisis({ 0: 'ثمّ', 1: 'بعد ذلك', 2: 'وبالتالي' });
    setOrdreVerifie(null);
    setProbChoisie(null);
  }

  function basculerIdee(id: string) {
    const idee = cas.ideesBrouillon.find((i) => i.id === id);
    if (!idee) return;

    const dejaSupprime = idsSupprimes.includes(id);
    if (dejaSupprime) {
      sonClic();
      setIdsSupprimes((prev) => prev.filter((x) => x !== id));
      setDernierClickInfo(null);
      return;
    }

    setIdsSupprimes((prev) => [...prev, id]);
    if (idee.estIntrus) {
      sonJuste();
      setDernierClickInfo({
        ok: true,
        texte: `✓ شطب موفّق! ${idee.raisonIntrus ?? 'فكرة خارج المطلوب.'}`,
      });
    } else {
      sonFaux();
      setDernierClickInfo({
        ok: false,
        texte: '✕ انتبه! هذه فكرة أساسية مطلوبة في العرض — اضغط عليها مجددًا لإرجاعها إلى المسوّدة.',
      });
    }
  }

  function deplacerIdee(idx: number, direction: -1 | 1) {
    const cible = idx + direction;
    if (cible < 0 || cible >= ordreEleve.length) return;
    sonClic();
    setOrdreVerifie(null);
    setOrdreEleve((prev) => {
      const copie = [...prev];
      const temp = copie[idx];
      copie[idx] = copie[cible];
      copie[cible] = temp;
      return copie;
    });
  }

  function verifierOrdre() {
    const estJuste =
      ordreEleve.length === ordreAttenduIds.length &&
      ordreEleve.every((id, i) => id === ordreAttenduIds[i]);
    if (estJuste) {
      sonJuste();
      setOrdreVerifie('ok');
    } else {
      sonFaux();
      setOrdreVerifie('faux');
    }
  }

  function choisirProblematique(p: ChoixProblematique) {
    setProbChoisie(p.id);
    if (p.estCorrect) {
      sonJuste();
      if (tri.pretPourRedaction && ordreValide) {
        onReussi(cas.id);
        onSauverIdee?.({
          id: `idea-texte-${cas.id}`,
          categorie: 'texteScientifique',
          source: 'استوديو النص العلمي · أ. كتفي زينة',
          titre: cas.titre,
          regle: cas.reglePapier,
        });
      }
    } else {
      sonFaux();
    }
  }

  const texteCompletPourEquilibre = [
    cas.amorceIntro,
    ...ideesDeveloppementModele.map((i) => i.texte),
    cas.conclusionModele,
  ].join(' ');
  const checkNormalAnormal = verifierEquilibreNormalAnormal(texteCompletPourEquilibre);

  const guideTexte: { etat: EtatMoustakchif; message: string; source: string } = feuillePrete
    ? {
        etat: 'approved',
        message: 'نصّك العلمي متماسك ومرتّب بالروابط المنطقية — راجع توازن الطبيعي/الخلل أسفله ثم انتقل للتالي.',
        source: 'أ. كتفي شريف زينة',
      }
    : ordreVerifie === 'faux' || (dernierClickInfo && !dernierClickInfo.ok)
      ? {
          etat: 'trap',
          message:
            ordreVerifie === 'faux'
              ? 'الترتيب الزمني للعرض غير دقيق بعد: ابدأ بالآلية الأساسية/الطبيعية قبل النتيجة النهائية.'
              : (dernierClickInfo?.texte ?? 'تحقّق من الأفكار الأساسية قبل شطبها.'),
          source: 'مراجعة المسوّدة',
        }
      : !tri.pretPourRedaction
        ? {
            etat: 'focus',
            message: 'الخطوة 1: اشطب الأفكار الدخيلة خارج المطلوب فقط لتبقى مسوّدتك نقية ومختصرة.',
            source: 'أ. كتفي زينة · فرز المسوّدة',
          }
        : !ordreValide
          ? {
              etat: 'focus',
              message: 'الخطوة 2: رتّب أفكار العرض منطقيًا من الحالة الطبيعية نحو النتيجة واختر الروابط.',
              source: 'تسلسل العرض',
            }
          : {
              etat: 'check',
              message: 'الخطوة 3: اختر المشكل العلمي الدقيق الذي تُجيب عنه خاتمتك مباشرة.',
              source: 'فحص الإشكالية',
            };

  return (
    <section
      className="space-y-4"
      aria-label="استوديو النص العلمي التفاعلي بترتيب العرض والروابط"
      data-testid="atelier-studio-texte"
    >
      {/* الترويسة والتنقّل */}
      <div className="carte border-forest/25 bg-sage-soft/30 p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-bold text-mute">
              <span>الخطوة 3 · طاولة بناء النص العلمي</span>
              <span aria-hidden="true"> · </span>
              <span className="tnum">{nb(CAS_STUDIO_TEXTE.length)} نصوص علمية</span>
            </p>
            <h2 className="font-naskh mt-1 text-lg font-extrabold text-ink sm:text-xl">
              استوديو النص العلمي: اشطب الدخلاء، رتّب العرض، واربط بالروابط المنطقية
            </h2>
            <p className="mt-1 text-xs font-semibold leading-relaxed text-ink-soft sm:text-sm">
              ① اشطب 3 أفكار دخيلة من المسوّدة ← ② رتّب أفكار العرض زمنيًا (↑/↓) واختر الروابط ← ③
              اختر المشكل العلمي ← ④ احصل على ورقة إجابتك 20/20.
            </p>
          </div>
          <div className="shrink-0 text-left text-xs font-extrabold text-forest">
            متقَن: <RatioLtr a={reussis.length} b={CAS_STUDIO_TEXTE.length} />
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="اختيار النص العلمي">
          {CAS_STUDIO_TEXTE.map((c, i) => {
            const fait = reussis.includes(c.id);
            const actif = i === index;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => changerCas(i)}
                aria-current={actif ? 'step' : undefined}
                className={`tnum flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border px-2.5 text-xs font-extrabold transition ${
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

      {/* مرافق المستكشف الصامت للنص العلمي */}
      <CompagnonMoustakchif
        etat={guideTexte.etat}
        message={guideTexte.message}
        source={guideTexte.source}
        indice={cas.reglePapier}
        mode={modeMoustakchif}
        onChangerMode={onChangerModeMoustakchif}
        compact
        testId="moustakchif-studio-texte"
      />

      {/* بطاقة النص العلمي */}
      <article className="carte p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-mute">
          <span>{cas.uniteLabel}</span>
          {estDejaReussi && <span className="font-extrabold text-forest">✓ متقَن</span>}
        </div>

        <h3 className="font-naskh mt-1.5 text-base font-black text-ink sm:text-lg">{cas.titre}</h3>

        <div className="mt-3 rounded-2xl border border-forest/25 bg-sage-soft/35 p-4">
          <p className="text-[11px] font-extrabold text-forest">التعليمة:</p>
          <p className="font-naskh mt-1 text-sm font-black leading-relaxed text-ink sm:text-base">
            «{cas.consigne}»
          </p>
        </div>

        {/* مؤشر المراحل الأربع */}
        <ol className="mt-4 grid grid-cols-2 gap-2 text-center text-[11px] font-extrabold sm:grid-cols-4 sm:text-xs">
          <li
            className={`rounded-xl border px-2 py-2 ${
              tri.pretPourRedaction
                ? 'border-forest/40 bg-sage-soft text-forest'
                : 'border-forest bg-forest text-on-primary'
            }`}
          >
            1. فرز المسوّدة {tri.pretPourRedaction ? '✓' : ''}
          </li>
          <li
            className={`rounded-xl border px-2 py-2 ${
              ordreValide
                ? 'border-forest/40 bg-sage-soft text-forest'
                : tri.pretPourRedaction
                  ? 'border-forest bg-forest text-on-primary'
                  : 'border-line bg-bg text-mute'
            }`}
          >
            2. ترتيب العرض {ordreValide ? '✓' : ''}
          </li>
          <li
            className={`rounded-xl border px-2 py-2 ${
              feuillePrete
                ? 'border-forest/40 bg-sage-soft text-forest'
                : ordreValide
                  ? 'border-forest bg-forest text-on-primary'
                  : 'border-line bg-bg text-mute'
            }`}
          >
            3. المشكل العلمي {objetProb?.estCorrect ? '✓' : ''}
          </li>
          <li
            className={`rounded-xl border px-2 py-2 ${
              feuillePrete
                ? 'border-forest bg-forest text-on-primary'
                : 'border-line bg-bg text-mute'
            }`}
          >
            4. ورقة الإجابة
          </li>
        </ol>

        {/* المرحلة 1: فرز المسوّدة */}
        <div className="mt-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-black text-ink sm:text-sm">
              المرحلة 1 · اضغط على الأفكار الدخيلة لشطبها من مسوّدة العرض:
            </p>
            <span className="text-xs font-extrabold text-forest">
              الأفكار الدخيلة المشطوبة: <RatioLtr a={tri.intrusElimines} b={tri.intrusTotal} />
              {tri.fauxSupprimes > 0 ? ` · ✕ ${nb(tri.fauxSupprimes)} خطأ` : ''}
            </span>
          </div>

          <div className="space-y-2">
            {cas.ideesBrouillon.map((idee) => {
              const estSupprime = idsSupprimes.includes(idee.id);
              const estErreur = estSupprime && !idee.estIntrus;
              const estBonSchtab = estSupprime && idee.estIntrus;

              return (
                <button
                  key={idee.id}
                  type="button"
                  onClick={() => basculerIdee(idee.id)}
                  aria-pressed={estSupprime}
                  className={`flex min-h-[48px] w-full items-start justify-between gap-3 rounded-xl border p-3.5 text-right transition ${
                    estErreur
                      ? 'border-clay bg-clay/10 text-ink'
                      : estBonSchtab
                        ? 'border-line bg-bg/70 text-mute'
                        : 'border-line bg-paper text-ink hover:border-forest/50'
                  }`}
                >
                  <span
                    className={`text-xs font-semibold leading-relaxed sm:text-sm ${
                      estSupprime ? 'line-through opacity-70' : ''
                    }`}
                  >
                    {idee.texte}
                  </span>
                  <span
                    className={`shrink-0 text-[11px] font-black ${
                      estErreur
                        ? 'text-clay'
                        : estBonSchtab
                          ? 'text-forest'
                          : 'text-mute'
                    }`}
                  >
                    {estErreur ? '✕ أرجعها' : estBonSchtab ? '✓ مشطوب' : 'اشطب'}
                  </span>
                </button>
              );
            })}
          </div>

          {dernierClickInfo && (
            <p
              role="status"
              className={`rounded-xl border px-3.5 py-2.5 text-xs font-bold leading-relaxed ${
                dernierClickInfo.ok
                  ? 'border-forest/30 bg-sage-soft/45 text-forest'
                  : 'border-clay/40 bg-clay/10 text-clay'
              }`}
            >
              {dernierClickInfo.texte}
            </p>
          )}
        </div>

        {/* المرحلة 2 (الجديدة!): ترتيب أفكار العرض منطقيًا (↑ / ↓) + اختيار الروابط المنطقية */}
        {tri.pretPourRedaction && (
          <div
            className="mt-5 rounded-2xl border border-forest/30 bg-bg/75 p-4 sm:p-5"
            data-testid="studio-texte-ordre"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-black text-forest sm:text-sm">
                  المرحلة 2 · رتّب أفكار العرض زمنيًا (↑ / ↓) واختر الروابط المنطقية:
                </p>
                <p className="mt-0.5 text-xs font-semibold text-ink-soft">
                  المصحّح يخصم على «التشتّت المنطقي» — حرّك كلّ فكرة لموقعها الدقيق في السلسلة البيولوجية.
                </p>
              </div>
              {!ordreValide && (
                <button
                  type="button"
                  onClick={() => {
                    sonClic();
                    setOrdreEleve(ordreAttenduIds);
                    setOrdreVerifie('ok');
                  }}
                  className="text-xs font-extrabold text-forest underline underline-offset-4 hover:text-ink"
                >
                  رتّب تلقائيًا
                </button>
              )}
            </div>

            <div className="mt-3 space-y-2.5">
              {ordreEleve.map((id, idx) => {
                const idee = cas.ideesBrouillon.find((x) => x.id === id);
                if (!idee) return null;
                const bonEmplacement = ordreVerifie !== null && ordreAttenduIds[idx] === id;
                const mauvaisEmplacement = ordreVerifie === 'faux' && ordreAttenduIds[idx] !== id;
                return (
                  <div key={id} className="space-y-1.5">
                    <div
                      className={`flex items-start gap-2.5 rounded-xl border p-3 transition ${
                        bonEmplacement
                          ? 'border-forest bg-sage-soft/45'
                          : mauvaisEmplacement
                            ? 'border-clay bg-clay/10'
                            : 'border-line bg-paper'
                      }`}
                    >
                      {/* أزرار التحريك للأعلى وللأسفل */}
                      <div className="flex shrink-0 flex-col gap-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => deplacerIdee(idx, -1)}
                          aria-label={`رفع الفكرة ${nb(idx + 1)} للأعلى`}
                          className="grid h-8 w-8 place-items-center rounded-lg border border-line bg-bg text-xs font-black text-ink transition hover:border-forest disabled:opacity-35"
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          disabled={idx === ordreEleve.length - 1}
                          onClick={() => deplacerIdee(idx, 1)}
                          aria-label={`إنزال الفكرة ${nb(idx + 1)} للأسفل`}
                          className="grid h-8 w-8 place-items-center rounded-lg border border-line bg-bg text-xs font-black text-ink transition hover:border-forest disabled:opacity-35"
                        >
                          ↓
                        </button>
                      </div>

                      <div className="min-w-0 flex-1">
                        <span className="tnum text-[11px] font-black text-forest">
                          الخطوة {nb(idx + 1)} {bonEmplacement ? '✓' : mauvaisEmplacement ? '✕ غيّر موضعها' : ''}
                        </span>
                        <p className="mt-0.5 text-xs font-semibold leading-relaxed text-ink sm:text-sm">
                          {idee.texte}
                        </p>
                      </div>
                    </div>

                    {/* مبدّل الرابط المنطقي بين كل فقرتين */}
                    {idx < ordreEleve.length - 1 && (
                      <div className="flex flex-wrap items-center justify-center gap-1.5 py-0.5">
                        <span className="text-[11px] font-bold text-mute">الرابط:</span>
                        {CONNECTEURS_LOGIQUES.map((conn) => {
                          const actif = (connecteursChoisis[idx] ?? 'ثمّ') === conn;
                          return (
                            <button
                              key={conn}
                              type="button"
                              onClick={() => {
                                sonClic();
                                setConnecteursChoisis((prev) => ({ ...prev, [idx]: conn }));
                              }}
                              className={`min-h-[30px] rounded-lg border px-2.5 text-[11px] font-extrabold transition ${
                                actif
                                  ? 'border-forest bg-forest text-on-primary'
                                  : 'border-line bg-paper text-ink-soft hover:border-forest/50'
                              }`}
                            >
                              {conn}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              {ordreVerifie === 'faux' && (
                <p role="alert" className="text-xs font-bold text-clay">
                  ✕ التسلسل غير دقيق بعد — تأمّل البطاقات المعلّمة بـ ✕ ورتّبها من البداية نحو النتيجة.
                </p>
              )}
              {ordreVerifie === 'ok' && (
                <p role="status" className="text-xs font-black text-forest">
                  ✓ تسلسل منطقي وزمني 100%! اختر الآن المشكل العلمي لفتح ورقة الإجابة الكاملة.
                </p>
              )}
              {!ordreValide && (
                <button
                  type="button"
                  onClick={verifierOrdre}
                  className="btn btn-primary mr-auto min-h-[42px] px-5 text-xs"
                >
                  تحقّق من ترتيب العرض ✓
                </button>
              )}
            </div>
          </div>
        )}

        {/* المرحلة 3: اختيار المشكل العلمي */}
        {tri.pretPourRedaction && ordreValide && (
          <div className="mt-5 rounded-2xl border border-forest/30 bg-bg/75 p-4 sm:p-5">
            <p className="text-xs font-black text-forest sm:text-sm">
              المرحلة 3 · اختر المشكل العلمي الدقيق للمقدّمة:
            </p>
            <p className="mt-1 text-xs font-semibold text-ink-soft">
              التمهيد: «{cas.amorceIntro}»
            </p>

            <div className="mt-3 space-y-2">
              {cas.problematiques.map((p) => {
                const selectionne = probChoisie === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => choisirProblematique(p)}
                    aria-pressed={selectionne}
                    className={`block min-h-[48px] w-full rounded-xl border p-3.5 text-right text-xs font-bold leading-relaxed transition sm:text-sm ${
                      selectionne
                        ? p.estCorrect
                          ? 'border-forest bg-sage-soft/65 text-ink'
                          : 'border-clay bg-clay/10 text-ink'
                        : 'border-line bg-paper text-ink hover:border-forest'
                    }`}
                  >
                    {p.texte}
                  </button>
                );
              })}
            </div>

            {objetProb && (
              <p
                role="status"
                className={`mt-3 rounded-xl border px-3.5 py-2.5 text-xs font-bold leading-relaxed ${
                  objetProb.estCorrect
                    ? 'border-forest/30 bg-sage-soft/50 text-forest'
                    : 'border-clay/40 bg-clay/10 text-clay'
                }`}
              >
                {objetProb.estCorrect ? '✓ ' : '✕ '}
                {objetProb.feedback}
              </p>
            )}
          </div>
        )}

        {/* المرحلة 4: معاينة ورقة الإجابة النموذجية يوم الباك بروابط التلميذ */}
        {feuillePrete && objetProb && (
          <div className="mt-5 space-y-4">
            <div className="rounded-2xl border border-forest/35 bg-paper p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-2.5 text-xs font-black text-forest">
                <span>ورقة الإجابة النموذجية · النص العلمي المهيكل</span>
                <span className="text-mute">مقدمة ← عرض مرتّب بالروابط ← خاتمة</span>
              </div>

              <div className="font-naskh mt-4 space-y-4 text-sm leading-loose text-ink sm:text-base">
                <div>
                  <p className="font-sans text-[11px] font-black text-forest">المقدّمة (تمهيد + مشكل علمي):</p>
                  <p className="mt-1 indent-6">
                    {cas.amorceIntro} <strong>{objetProb.texte}</strong>
                  </p>
                </div>

                <div>
                  <p className="font-sans text-[11px] font-black text-forest">
                    العرض (أفكارك المرتّبة مع روابطك المنطقية):
                  </p>
                  <div className="mt-1 space-y-1.5 indent-6">
                    {ideesDeveloppementModele.map((idee, i) => (
                      <p key={idee.id}>
                        {i > 0 && (
                          <strong className="text-forest">
                            {connecteursChoisis[i - 1] ?? 'ثمّ'}{' '}
                          </strong>
                        )}
                        {idee.texte}
                      </p>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="font-sans text-[11px] font-black text-forest">
                    الخاتمة (إجابة مركّزة عن المشكل):
                  </p>
                  <p className="mt-1 indent-6">{cas.conclusionModele}</p>
                </div>
              </div>

              {/* فحص أ. كتفي زينة لثنائية الطبيعي / الخلل */}
              <div className="mt-4 border-t border-line pt-3 text-xs font-bold">
                <p className={checkNormalAnormal.equilibreOk ? 'text-forest' : 'text-honey-ink'}>
                  {checkNormalAnormal.equilibreOk ? '✓ ' : '◎ '}
                  فحص توازن الطبيعي والخلل (أ. كتفي زينة): {checkNormalAnormal.message}
                </p>
              </div>
            </div>

            {/* مبدّل بالدارجة ⇄ قاعدة الورقة */}
            <div className="rounded-xl border border-line bg-bg/70 p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-black text-ink">طبّقها هكذا في ورقتك يوم الباك</span>
                <div
                  className="inline-flex rounded-lg border border-line bg-paper p-0.5 text-[11px] font-extrabold"
                  role="tablist"
                  aria-label="أسلوب النصيحة"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={modeVoix === 'darja'}
                    onClick={() => setModeVoix('darja')}
                    className={`rounded-md px-2.5 py-1 transition ${
                      modeVoix === 'darja'
                        ? 'bg-forest text-on-primary'
                        : 'text-ink-soft hover:text-ink'
                    }`}
                  >
                    بالدارجة السريعة
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={modeVoix === 'papier'}
                    onClick={() => setModeVoix('papier')}
                    className={`rounded-md px-2.5 py-1 transition ${
                      modeVoix === 'papier'
                        ? 'bg-forest text-on-primary'
                        : 'text-ink-soft hover:text-ink'
                    }`}
                  >
                    قاعدة الورقة
                  </button>
                </div>
              </div>
              <p className="mt-2 text-xs font-semibold leading-relaxed text-ink-soft sm:text-sm">
                {modeVoix === 'darja' ? cas.astuceDarja : cas.reglePapier}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              {onEtapeSuivante && (
                <button
                  type="button"
                  onClick={onEtapeSuivante}
                  className="btn btn-secondary min-h-[42px] px-4 text-xs"
                >
                  الانتقال إلى الخطوة 4: صحّح بعين المصحّح
                </button>
              )}
              <button
                type="button"
                onClick={() => changerCas((index + 1) % CAS_STUDIO_TEXTE.length)}
                className="btn btn-primary min-h-[42px] px-5 text-xs"
              >
                {index + 1 < CAS_STUDIO_TEXTE.length ? 'النص العلمي التالي ←' : 'إعادة من النص 1'}
              </button>
            </div>
          </div>
        )}
      </article>
    </section>
  );
}
