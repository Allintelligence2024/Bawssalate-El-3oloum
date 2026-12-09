// src/components/BaniTexteScientifique.tsx
// باني النص العلمي ومختبر الوثائق — داخل <FocusShell> الصافي:
// • اختيار الوحدة والموضوع مطوي في زر «الوحدة X ▾» بالشريط العلوي (صفر جدران شرائح)
// • دليل البناء مطوي افتراضيًا ويُفتح عند الطلب فقط
// • يبدأ الطالب بالكتابة مباشرة فوق الطيّ

import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Eye,
  EyeOff,
  FileText,
  Lock,
  Sparkles,
  X,
  XCircle,
} from 'lucide-react';
import {
  abonnerPassBac,
  demanderPassBac,
  estPassBacActif,
  peutOuvrirTexteScientifique,
} from '../utils/passBac';
import {
  SUJETS_TEXTE_SCIENTIFIQUE,
  type SujetTexteScientifique,
} from '../data/textesScientifiques';
import type { Etat, TexteScientifiqueProgres } from '../types';
import {
  analyserTexteScientifique,
  CAS_ANALYSE_DOCUMENT,
  evaluerAnalyseDocument,
  type RapportAnalyseDocument,
  type RapportAnalyseTexte,
} from '../utils/analyseTexteScientifique';
import { nb } from '../utils/dates';
import { sonApplaudissement, sonClic, sonJuste } from '../utils/son';
import BoutonPartagerCarte from './BoutonPartagerCarte';
import FocusShell from './FocusShell';
import SchemasUltimesSvg from './SchemasUltimesSvg';
import { BdiLtr, ScientificText } from './BdiLtr';

interface Props {
  etat: Etat;
  uniteInitiale?: string;
  onEnregistrerProgres: (sujetId: string, progres: TexteScientifiqueProgres) => void;
  onFermer: () => void;
}

const LTR_ISOLATE = { direction: 'ltr', unicodeBidi: 'isolate' } as const;

export default function BaniTexteScientifique({
  etat,
  uniteInitiale,
  onEnregistrerProgres,
  onFermer,
}: Props) {
  const [passActif, setPassActif] = useState<boolean>(() => estPassBacActif());
  useEffect(() => abonnerPassBac((e) => setPassActif(e.actif)), []);

  const initial = useMemo(() => {
    const actifInit = estPassBacActif();
    if (uniteInitiale && peutOuvrirTexteScientifique(uniteInitiale, actifInit)) {
      const found = SUJETS_TEXTE_SCIENTIFIQUE.find((s) => s.uniteId === uniteInitiale);
      if (found) return found.id;
    }
    if (
      etat.onboarding?.uniteDepart &&
      peutOuvrirTexteScientifique(etat.onboarding.uniteDepart, actifInit)
    ) {
      const found = SUJETS_TEXTE_SCIENTIFIQUE.find(
        (s) => s.uniteId === etat.onboarding?.uniteDepart,
      );
      if (found) return found.id;
    }
    return SUJETS_TEXTE_SCIENTIFIQUE[0].id;
  }, [uniteInitiale, etat.onboarding?.uniteDepart]);

  const [modeAtelier, setModeAtelier] = useState<'texte' | 'document'>('texte');
  const [sujetId, setSujetId] = useState<string>(initial);
  const [selecteurOuvert, setSelecteurOuvert] = useState(false);

  const sujet: SujetTexteScientifique =
    SUJETS_TEXTE_SCIENTIFIQUE.find((s) => s.id === sujetId) ?? SUJETS_TEXTE_SCIENTIFIQUE[0];

  const unitesDisponibles = useMemo(() => {
    const map = new Map<
      string,
      { id: string; numero: number; titre: string; sujets: SujetTexteScientifique[] }
    >();
    for (const s of SUJETS_TEXTE_SCIENTIFIQUE) {
      const ex = map.get(s.uniteId);
      if (ex) ex.sujets.push(s);
      else map.set(s.uniteId, { id: s.uniteId, numero: s.uniteNumero, titre: s.uniteTitre, sujets: [s] });
    }
    return Array.from(map.values()).sort((a, b) => a.numero - b.numero);
  }, []);

  // حالة مختبر تحليل الوثيقة والفرضية
  const [casDocId, setCasDocId] = useState<string>(CAS_ANALYSE_DOCUMENT[0].id);
  const casDoc = useMemo(
    () => CAS_ANALYSE_DOCUMENT.find((c) => c.id === casDocId) ?? CAS_ANALYSE_DOCUMENT[0],
    [casDocId],
  );
  const [texteDoc, setTexteDoc] = useState<string>('');
  const [rapportDoc, setRapportDoc] = useState<RapportAnalyseDocument | null>(null);
  const [modeleDocVisible, setModeleDocVisible] = useState<boolean>(false);

  const [texte, setTexte] = useState<string>(
    () => etat.textesScientifiques?.[initial]?.dernierTexte ?? '',
  );
  // مطوي افتراضيًا حتى يبدأ التحرير فوق الطيّ فورًا
  const [guideOuvert, setGuideOuvert] = useState<boolean>(false);
  const [modeleVisible, setModeleVisible] = useState<boolean>(false);
  const [rapportValide, setRapportValide] = useState<RapportAnalyseTexte | null>(null);

  function changerSujet(nouvelId: string) {
    sonClic();
    setSujetId(nouvelId);
    setTexte(etat.textesScientifiques?.[nouvelId]?.dernierTexte ?? '');
    setRapportValide(null);
    setModeleVisible(false);
    setSelecteurOuvert(false);
  }

  const gabaritReference = useMemo(
    () =>
      [
        sujet.guidePlan.intro,
        sujet.guidePlan.probleme,
        'أوّلًا، … لأنّ … ممّا يؤدّي إلى …',
        'ثانيًا، … بفضل … وبالتالي …',
        'خلاصة: ومنه نستنتج أنّ',
      ].join('\n'),
    [sujet.guidePlan.intro, sujet.guidePlan.probleme],
  );

  const analyseLive = useMemo(
    () =>
      analyserTexteScientifique(texte, sujet.concepts, {
        exigerStructureComplete: true,
        gabaritReference,
      }),
    [texte, sujet.concepts, gabaritReference],
  );

  const rapport = rapportValide;

  function lancerAnalyse() {
    sonClic();
    const res = analyserTexteScientifique(texte, sujet.concepts, {
      exigerStructureComplete: true,
      gabaritReference,
    });
    setRapportValide(res);

    const prev = etat.textesScientifiques?.[sujet.id];
    const meilleur = Math.max(prev?.meilleurScore5 ?? 0, res.noteEstimeeSur5);
    onEnregistrerProgres(sujet.id, {
      dernierTexte: texte,
      motsClesDetectes: res.presents,
      totalMotsCles: res.totalConcepts,
      structureOk: res.structureComplete,
      meilleurScore5: meilleur,
      tentatives: (prev?.tentatives ?? 0) + 1,
      majLe: new Date().toISOString(),
    });

    if (res.noteEstimeeSur5 >= 4) {
      sonApplaudissement();
    } else if (res.noteEstimeeSur5 >= 2.5) {
      sonJuste();
    }
  }

  function insererGabarit(partie: 'intro' | 'corps' | 'conclusion') {
    sonClic();
    if (partie === 'intro') {
      const bloc = `${sujet.guidePlan.intro}\n${sujet.guidePlan.probleme}\n\n`;
      setTexte((prev) => (prev.trim() ? `${bloc}${prev}` : bloc));
    } else if (partie === 'corps') {
      const bloc = `أوّلًا، … لأنّ … ممّا يؤدّي إلى …\nثانيًا، … بفضل … وبالتالي …\n`;
      setTexte((prev) => (prev.trim() ? `${prev.trim()}\n\n${bloc}` : bloc));
    } else {
      const bloc = `\n\nخلاصة: ومنه نستنتج أنّ `;
      setTexte((prev) => `${prev.trim()}${bloc}`);
    }
  }

  const boutonSelecteur = (
    <button
      type="button"
      data-testid="bani-selecteur-btn"
      onClick={() => setSelecteurOuvert(true)}
      className="inline-flex h-8 items-center gap-1 rounded-lg border border-line bg-bg px-2.5 text-[11px] font-extrabold text-ink transition hover:border-forest"
    >
      <span>
        {modeAtelier === 'texte'
          ? `الوحدة ${nb(sujet.uniteNumero)}`
          : `وثيقة ${nb(casDoc.uniteNumero)}`}
      </span>
      <ChevronDown className="h-3.5 w-3.5 text-forest" aria-hidden="true" />
    </button>
  );

  return (
    <>
      <FocusShell
        titre="مختبر التحرير"
        onQuitter={onFermer}
        actionGauche={boutonSelecteur}
        onAide={modeAtelier === 'texte' ? () => setGuideOuvert((v) => !v) : undefined}
        aideLabel="دليل بناء النص العلمي"
        testId="bani-texte-scientifique"
      >
        <div className="space-y-3.5">
          {/* مبدّل مضغوط: النص العلمي | تحليل وثيقة */}
          <div
            className="grid grid-cols-2 gap-1.5 rounded-xl border border-line bg-bg/70 p-1"
            role="tablist"
            aria-label="نوع التحرير"
          >
            <button
              type="button"
              role="tab"
              aria-selected={modeAtelier === 'texte'}
              onClick={() => {
                sonClic();
                setModeAtelier('texte');
              }}
              className={`min-h-[38px] rounded-lg px-2 text-xs font-extrabold transition-colors ${
                modeAtelier === 'texte'
                  ? 'bg-paper text-forest shadow-sm'
                  : 'text-ink-soft hover:text-ink'
              }`}
            >
              النص العلمي (<BdiLtr>5</BdiLtr> ن)
            </button>
            <button
              type="button"
              role="tab"
              data-testid="bani-tab-document"
              aria-selected={modeAtelier === 'document'}
              onClick={() => {
                sonClic();
                setModeAtelier('document');
              }}
              className={`min-h-[38px] rounded-lg px-2 text-xs font-extrabold transition-colors ${
                modeAtelier === 'document'
                  ? 'bg-paper text-forest shadow-sm'
                  : 'text-ink-soft hover:text-ink'
              }`}
            >
              تحليل وثيقة وفرضية
            </button>
          </div>

          {modeAtelier === 'document' ? (
            <section className="space-y-3.5" data-testid="labo-analyse-document">
              <div className="carte p-4">
                <p className="text-[11px] font-extrabold text-forest">
                  الوحدة {nb(casDoc.uniteNumero)} ·{' '}
                  {casDoc.typeExercice === 'hypothese'
                    ? 'تحليل + فرضية'
                    : 'تحليل مقارن + استنتاج'}
                </p>
                <h2 className="font-naskh mt-1 text-base font-black text-ink">{casDoc.titre}</h2>
                <div className="mt-2.5">
                  <SchemasUltimesSvg id={casDoc.schemaId} />
                </div>
                <p className="mt-2.5 rounded-xl border border-forest/25 bg-sage-soft/35 p-3 text-xs font-bold leading-relaxed text-ink">
                  <ScientificText text={casDoc.consigne} />
                </p>

                <button
                  type="button"
                  onClick={() => {
                    sonClic();
                    setTexteDoc(casDoc.amorceAr);
                  }}
                  className="btn-mini mt-2.5 text-xs font-bold text-forest"
                >
                  + أدرج هيكل الجملة المنهجية
                </button>

                <textarea
                  data-testid="labo-doc-input"
                  value={texteDoc}
                  onChange={(e) => setTexteDoc(e.target.value)}
                  rows={5}
                  dir="rtl"
                  spellCheck={false}
                  placeholder="اكتب تحليلك للوثيقة مع القيم والشاهد ثمّ الاستنتاج…"
                  className="mt-2.5 w-full rounded-xl border border-line bg-bg p-3 text-sm leading-relaxed text-ink focus:border-forest focus:outline-none"
                />

                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    data-testid="labo-doc-eval-btn"
                    onClick={() => {
                      sonClic();
                      const r = evaluerAnalyseDocument(texteDoc, casDoc);
                      setRapportDoc(r);
                      if (r.noteSur3 >= 2.25) sonJuste();
                    }}
                    className="btn btn-primary min-h-[44px] flex-1 text-xs font-extrabold"
                  >
                    قيّم إجابتي ←
                  </button>
                  <button
                    type="button"
                    onClick={() => setModeleDocVisible((v) => !v)}
                    className="btn btn-secondary min-h-[44px] px-3.5 text-xs font-extrabold"
                  >
                    {modeleDocVisible ? 'إخفاء النموذج' : 'النموذج'}
                  </button>
                </div>

                {rapportDoc && (
                  <div className="mt-3.5 rounded-xl border border-forest/30 bg-sage-soft/25 p-3.5 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-extrabold text-forest">تقييم المنهجية</span>
                      <span
                        dir="ltr"
                        style={LTR_ISOLATE}
                        className="tnum text-base font-black text-ink"
                      >
                        {rapportDoc.noteSur3.toFixed(2)} / 3
                      </span>
                    </div>
                    <p className="mt-1 font-bold text-ink">{rapportDoc.conseilPrincipal}</p>
                    <div className="mt-2.5 grid gap-1.5 sm:grid-cols-2">
                      {rapportDoc.criteres.map((cr) => (
                        <div
                          key={cr.id}
                          className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-bold ${
                            cr.ok
                              ? 'border-forest/35 bg-paper text-forest-deep'
                              : 'border-clay/35 bg-clay/8 text-clay'
                          }`}
                        >
                          {cr.ok ? (
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          ) : (
                            <XCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          )}
                          <span>{cr.labelAr}</span>
                        </div>
                      ))}
                    </div>
                    {rapportDoc.manquants.length > 0 && (
                      <p className="mt-2 text-[11px] font-bold text-clay">
                        مفاهيم ناقصة (<BdiLtr>{nb(rapportDoc.motsPresents)}/{nb(rapportDoc.motsTotal)}</BdiLtr>):{' '}
                        {rapportDoc.manquants.join(' · ')}
                      </p>
                    )}
                  </div>
                )}

                {modeleDocVisible && (
                  <div className="mt-3 rounded-xl border border-gold/40 bg-gold-soft/25 p-3.5 text-xs leading-relaxed text-ink">
                    <p className="font-extrabold text-forest-deep">صياغة نموذجية</p>
                    <p className="mt-1 whitespace-pre-line">{casDoc.modeleAr}</p>
                  </div>
                )}
              </div>
            </section>
          ) : (
            <>
              {/* بطاقة التعليمة الموجزة */}
              <section className="carte p-4">
                <p className="text-[11px] font-extrabold text-forest">
                  الوحدة {nb(sujet.uniteNumero)} · {sujet.uniteTitre}
                </p>
                <h2 className="font-naskh mt-1 text-base font-black text-ink sm:text-lg">
                  <ScientificText text={sujet.titre} />
                </h2>
                <p className="mt-2 rounded-xl border border-forest/25 bg-sage-soft/35 p-3 text-xs font-bold leading-relaxed text-ink sm:text-sm">
                  <ScientificText text={sujet.consigne} />
                </p>
              </section>

              {/* دليل البناء (مطوي افتراضيًا — يُفتح بزر ؟ أو النقر) */}
              {guideOuvert && (
                <section className="carte space-y-2.5 border-forest/25 bg-paper p-4 text-xs leading-relaxed">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 font-extrabold text-forest">
                      <BookOpen className="h-4 w-4" aria-hidden="true" />
                      <span>دليل البناء السريع</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setGuideOuvert(false)}
                      className="text-xs font-bold text-mute hover:text-ink"
                    >
                      إخفاء
                    </button>
                  </div>
                  <p className="text-ink-soft">
                    <strong className="text-ink">المشكل: </strong>
                    {sujet.guidePlan.probleme}
                  </p>
                  <ul className="list-disc space-y-1 ps-5 text-ink-soft">
                    {sujet.guidePlan.pointsCles.map((pt, idx) => (
                      <li key={idx}>{pt}</li>
                    ))}
                  </ul>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    <button
                      type="button"
                      onClick={() => insererGabarit('intro')}
                      className="btn-mini min-h-[36px] text-xs"
                    >
                      + مقدّمة ومشكل
                    </button>
                    <button
                      type="button"
                      onClick={() => insererGabarit('corps')}
                      className="btn-mini min-h-[36px] text-xs"
                    >
                      + روابط العرض
                    </button>
                    <button
                      type="button"
                      onClick={() => insererGabarit('conclusion')}
                      className="btn-mini min-h-[36px] text-xs"
                    >
                      + خاتمة
                    </button>
                  </div>
                </section>
              )}

              {/* محرّر النص العلمي */}
              <section className="carte p-4">
                <div className="mb-2 flex items-center justify-between gap-2 text-xs">
                  <label htmlFor="bani-texte-area" className="font-extrabold text-ink">
                    نصّك العلمي
                  </label>
                  <span className="tnum font-bold text-mute">{nb(analyseLive.nbMots)} كلمة</span>
                </div>

                <textarea
                  id="bani-texte-area"
                  data-testid="bani-textarea"
                  value={texte}
                  onChange={(e) => {
                    setTexte(e.target.value);
                    if (rapportValide) setRapportValide(null);
                  }}
                  rows={8}
                  dir="rtl"
                  spellCheck={false}
                  placeholder="مقدّمة ← مشكل (؟) ← عرض بالآليات والروابط السببية ← خلاصة…"
                  className="w-full rounded-2xl border border-line bg-bg p-3.5 text-sm leading-relaxed text-ink focus:border-forest focus:outline-none"
                />

                {analyseLive.estGabaritNonComplete && (
                  <p
                    role="status"
                    className="mt-2 rounded-xl border border-honey-line bg-honey-soft/70 px-3 py-2 text-xs font-bold text-honey-ink"
                  >
                    أكمل فراغات القالب بجملك العلمية لبدء الفحص.
                  </p>
                )}

                {/* مؤشّر البنية الأربع */}
                <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-bold">
                  {(
                    [
                      ['مقدّمة', analyseLive.structure.introduction],
                      ['مشكل (؟)', analyseLive.structure.probleme],
                      ['عرض', analyseLive.structure.corps],
                      ['خاتمة', analyseLive.structure.conclusion],
                    ] as const
                  ).map(([label, ok]) => (
                    <span
                      key={label}
                      className={`inline-flex items-center gap-1 ${ok ? 'text-forest' : 'text-mute'}`}
                    >
                      {ok ? (
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <XCircle className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
                      )}
                      <span>{label}</span>
                    </span>
                  ))}
                </div>

                <div className="mt-3.5 flex gap-2">
                  <button
                    type="button"
                    data-testid="bani-analyser-btn"
                    onClick={lancerAnalyse}
                    disabled={analyseLive.nbMots < 5}
                    className="btn btn-primary inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 text-xs font-extrabold disabled:opacity-50"
                  >
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                    <span>قيّم نصّي</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      sonClic();
                      setModeleVisible((v) => !v);
                    }}
                    className="btn btn-secondary inline-flex min-h-[44px] items-center justify-center gap-1.5 px-3.5 text-xs font-extrabold"
                  >
                    {modeleVisible ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                    <span>{modeleVisible ? 'إخفاء' : 'النموذج'}</span>
                  </button>
                </div>
              </section>

              {/* تقرير التقييم المحلي */}
              {rapport && (
                <section
                  className="carte space-y-3.5 border-forest/35 bg-paper p-4"
                  data-testid="bani-rapport"
                  aria-label="تقرير تقييم النص العلمي"
                >
                  <div className="flex items-center justify-between gap-3 border-b border-line pb-3">
                    <p className="text-sm font-bold text-ink">{rapport.verdictAr}</p>
                    <span
                      dir="ltr"
                      style={LTR_ISOLATE}
                      className="font-naskh tnum shrink-0 rounded-xl bg-sage-soft/55 px-3 py-1 text-xl font-black text-forest"
                    >
                      {rapport.noteEstimeeSur5.toFixed(2)} / 5
                    </span>
                  </div>

                  {rapport.estHachou && (
                    <div className="flex items-start gap-2 rounded-xl border border-clay/40 bg-clay/10 p-3 text-xs font-bold text-clay">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>كُشف حشو مصطلحات — اربطها في جمل سببية متماسكة.</span>
                    </div>
                  )}

                  <div className="grid gap-1.5 sm:grid-cols-2">
                    {rapport.concepts.map((c) => (
                      <div
                        key={c.id}
                        className={`flex items-start gap-2 rounded-xl border px-3 py-2 text-xs ${
                          c.present
                            ? 'border-forest/35 bg-sage-soft/35 text-ink'
                            : 'border-clay/35 bg-clay/8 text-ink'
                        }`}
                      >
                        {c.present ? (
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-forest" aria-hidden="true" />
                        ) : (
                          <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-clay" aria-hidden="true" />
                        )}
                        <span className="font-bold">{c.labelAr}</span>
                      </div>
                    ))}
                  </div>

                  {rapport.conseilsAr.length > 0 && (
                    <ul className="list-disc space-y-1 rounded-xl bg-honey-soft/45 p-3 ps-6 text-xs text-ink">
                      {rapport.conseilsAr.map((c, idx) => (
                        <li key={idx}>{c}</li>
                      ))}
                    </ul>
                  )}

                  {rapport.noteEstimeeSur5 >= 2.5 && (
                    <BoutonPartagerCarte
                      donnees={{
                        badgeAr: 'باني النص العلمي · التمرين 1',
                        titreAr: sujet.titre,
                        scorePrincipal: `${rapport.noteEstimeeSur5.toFixed(2)} / 5`,
                        sousTitreAr: `كشفتُ ${nb(rapport.presents)} من ${nb(rapport.totalConcepts)} مفاهيم`,
                        detailsAr: [`الوحدة ${nb(sujet.uniteNumero)} · ${sujet.uniteTitre}`],
                        accent: rapport.noteEstimeeSur5 >= 4 ? 'honey' : 'forest',
                      }}
                      nomFichier={`bousala-texte-${sujet.uniteId}.png`}
                    />
                  )}
                </section>
              )}

              {modeleVisible && (
                <section className="carte border-honey-line bg-paper p-4" aria-label="النموذج الكامل">
                  <div className="mb-2 flex items-center gap-1.5 text-xs font-extrabold text-honey-ink">
                    <FileText className="h-4 w-4" aria-hidden="true" />
                    <span>النص النموذجي (للمقارنة)</span>
                  </div>
                  <div className="whitespace-pre-line text-sm leading-relaxed text-ink">
                    {sujet.modeleComplet}
                  </div>
                </section>
              )}
            </>
          )}
        </div>
      </FocusShell>

      {/* نافذة تغيير الوحدة / الموضوع المطويّة في الشريط العلوي */}
      {selecteurOuvert && (
        <div
          className="fixed inset-0 z-[95] flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="تغيير موضوع التحرير"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelecteurOuvert(false);
          }}
        >
          <div
            dir="rtl"
            className="max-h-[82dvh] w-full max-w-md overflow-y-auto rounded-t-3xl border border-line bg-paper p-4 shadow-2xl sm:rounded-3xl"
          >
            <div className="flex items-center justify-between border-b border-line pb-3">
              <h2 className="font-naskh text-base font-black text-ink">
                {modeAtelier === 'texte' ? 'اختر موضوع النص العلمي' : 'اختر الوثيقة'}
              </h2>
              <button
                type="button"
                onClick={() => setSelecteurOuvert(false)}
                aria-label="إغلاق"
                className="grid h-9 w-9 place-items-center rounded-xl bg-bg text-ink-soft"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {modeAtelier === 'texte' ? (
              <div className="mt-3 space-y-3">
                {unitesDisponibles.map((u) => {
                  const verrouille = !peutOuvrirTexteScientifique(u.id, passActif);
                  return (
                    <div key={u.id} className="space-y-1">
                      <p className="flex items-center justify-between text-xs font-extrabold text-forest">
                        <span>
                          الوحدة {nb(u.numero)} · {u.titre}
                        </span>
                        {verrouille && <Lock className="h-3.5 w-3.5 text-honey-ink" aria-hidden="true" />}
                      </p>
                      <div className="divide-y divide-line overflow-hidden rounded-xl border border-line">
                        {u.sujets.map((s) => {
                          const actif = s.id === sujet.id;
                          return (
                            <button
                              key={s.id}
                              type="button"
                              onClick={() => {
                                if (verrouille) {
                                  setSelecteurOuvert(false);
                                  demanderPassBac('textes_scientifiques');
                                  return;
                                }
                                changerSujet(s.id);
                              }}
                              className={`flex min-h-[44px] w-full items-center justify-between gap-2 px-3 py-2 text-right text-xs font-bold transition hover:bg-bg/70 ${
                                actif ? 'bg-sage-soft/40 text-forest' : 'bg-paper text-ink'
                              }`}
                            >
                              <span className="truncate">{s.titre}</span>
                              {actif && <span className="font-black text-forest">✓</span>}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="mt-3 divide-y divide-line overflow-hidden rounded-2xl border border-line">
                {CAS_ANALYSE_DOCUMENT.map((c) => {
                  const actif = c.id === casDoc.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        sonClic();
                        setCasDocId(c.id);
                        setTexteDoc('');
                        setRapportDoc(null);
                        setModeleDocVisible(false);
                        setSelecteurOuvert(false);
                      }}
                      className={`flex min-h-[48px] w-full items-center justify-between gap-2 px-3.5 py-2.5 text-right text-xs font-bold ${
                        actif ? 'bg-sage-soft/40 text-forest' : 'bg-paper text-ink'
                      }`}
                    >
                      <span className="truncate">
                        الوحدة {nb(c.uniteNumero)} · {c.titre}
                      </span>
                      {actif && <span className="font-black text-forest">✓</span>}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
