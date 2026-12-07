// src/components/BaniTexteScientifique.tsx
// باني النص العلمي (التمرين الأول — 5 نقاط مضمونة في البكالوريا)
// 100% محلي دون إنترنت: دليل البناء خطوة بخطوة + محلّل الكلمات المفتاحية والروابط والهيكلة
// (مقدّمة · طرح المشكل (؟) · عرض بالآليات · خاتمة) + كشف الحشو + مقارنة بالنموذج.

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  FileText,
  Sparkles,
  XCircle,
} from 'lucide-react';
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
import GuideVerbesRapide from './GuideVerbesRapide';
import { IcoRetour } from './Icones';
import SchemasUltimesSvg from './SchemasUltimesSvg';
import {
  construireVictoireBac,
  extraireTopManquants,
  surlignerSegmentsTexte,
} from '../utils/pointsBacProteges';

interface Props {
  etat: Etat;
  uniteInitiale?: string;
  onEnregistrerProgres: (sujetId: string, progres: TexteScientifiqueProgres) => void;
  onOuvrirSyntheses?: () => void;
  onFermer: () => void;
}

const LTR_ISOLATE = { direction: 'ltr', unicodeBidi: 'isolate' } as const;

const NOMS_COURTS_UNITES: Record<string, string> = {
  u1: 'تركيب البروتين',
  u2: 'البنية والوظيفة',
  u3: 'النشاط الإنزيمي',
  u4: 'الدفاع عن الذات',
  u5: 'الاتصال العصبي',
  u6: 'التركيب الضوئي',
  u7: 'التنفّس والتخمّر',
  u8: 'التحويل الطاقوي',
  u9: 'النشاط التكتوني',
  u10: 'بنية الكرة الأرضية',
  u11: 'البنيات التكتونية',
};

export default function BaniTexteScientifique({
  etat,
  uniteInitiale,
  onEnregistrerProgres,
  onOuvrirSyntheses,
  onFermer,
}: Props) {
  const initial = useMemo(() => {
    if (uniteInitiale) {
      const found = SUJETS_TEXTE_SCIENTIFIQUE.find((s) => s.uniteId === uniteInitiale);
      if (found) return found.id;
    }
    if (etat.onboarding?.uniteDepart) {
      const found = SUJETS_TEXTE_SCIENTIFIQUE.find(
        (s) => s.uniteId === etat.onboarding?.uniteDepart,
      );
      if (found) return found.id;
    }
    return SUJETS_TEXTE_SCIENTIFIQUE[0].id;
  }, [uniteInitiale, etat.onboarding?.uniteDepart]);

  const [modeAtelier, setModeAtelier] = useState<'texte' | 'document'>('texte');
  const [sujetId, setSujetId] = useState<string>(initial);
  const sujet: SujetTexteScientifique =
    SUJETS_TEXTE_SCIENTIFIQUE.find((s) => s.id === sujetId) ?? SUJETS_TEXTE_SCIENTIFIQUE[0];
  const [filtreUnite, setFiltreUnite] = useState<string>(sujet.uniteId);

  const unitesDisponibles = useMemo(() => {
    const map = new Map<string, { id: string; numero: number; titre: string; count: number }>();
    for (const s of SUJETS_TEXTE_SCIENTIFIQUE) {
      const ex = map.get(s.uniteId);
      if (ex) ex.count += 1;
      else map.set(s.uniteId, { id: s.uniteId, numero: s.uniteNumero, titre: s.uniteTitre, count: 1 });
    }
    return Array.from(map.values()).sort((a, b) => a.numero - b.numero);
  }, []);

  const sujetsFiltres = useMemo(
    () => SUJETS_TEXTE_SCIENTIFIQUE.filter((s) => s.uniteId === filtreUnite),
    [filtreUnite],
  );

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
  const [guideOuvert, setGuideOuvert] = useState<boolean>(false);
  const [modeleVisible, setModeleVisible] = useState<boolean>(false);
  const [rapportValide, setRapportValide] = useState<RapportAnalyseTexte | null>(null);
  const conteneurRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = conteneurRef.current;
    if (el && typeof el.scrollTo === 'function') {
      el.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [modeAtelier]);

  function changerSujet(nouvelId: string) {
    sonClic();
    setSujetId(nouvelId);
    setTexte(etat.textesScientifiques?.[nouvelId]?.dernierTexte ?? '');
    setRapportValide(null);
    setModeleVisible(false);
  }

  // تحليل حيّ خفيف لعدد الكلمات وتلميح البنية أثناء الكتابة
  const analyseLive = useMemo(
    () =>
      analyserTexteScientifique(texte, sujet.concepts, {
        exigerStructureComplete: true,
      }),
    [texte, sujet.concepts],
  );

  const rapport = rapportValide;

  function lancerAnalyse() {
    sonClic();
    const res = analyserTexteScientifique(texte, sujet.concepts, {
      exigerStructureComplete: true,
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

  return (
    <div
      ref={conteneurRef}
      dir="rtl"
      className="fixed inset-0 z-[90] overflow-y-auto bg-cream"
      data-testid="bani-texte-scientifique"
    >
      <div className="mx-auto max-w-3xl px-4 pb-20 pt-5">
        {/* ترويسة ثابتة ونظيفة */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={onFermer}
            className="btn-mini min-h-[44px] px-3"
          >
            <span className="block h-4 w-4">
              <IcoRetour />
            </span>
            <span>رجوع</span>
          </button>
          <div className="flex items-center gap-2">
            <GuideVerbesRapide />
            <p className="hidden text-xs font-extrabold text-forest sm:block">
              التمرين الأول · 5 نقاط
            </p>
          </div>
        </div>

        <header className="mb-4">
          <p className="oeil">التحرير العلمي · منهجية ONEC · {nb(SUJETS_TEXTE_SCIENTIFIQUE.length)} موضوعًا + وثائق</p>
          <h1 className="titre-1 mt-0.5">باني النص العلمي ومختبر الوثائق</h1>
          <p className="petit doux mt-1">
            اكتب فقرتك العلمية أو تحليلك لوثيقة مرسومة كما في ورقة البكالوريا — تقييم محلي فوري
            للكلمات المفتاحية والهيكلة والشاهد بلا إنترنت.
          </p>
          <div
            className={`mt-3 grid gap-2 ${onOuvrirSyntheses ? 'grid-cols-3' : 'grid-cols-2'}`}
            role="tablist"
            aria-label="اختر نوع التحرير"
          >
            <button
              type="button"
              role="tab"
              aria-selected={modeAtelier === 'texte'}
              onClick={() => {
                sonClic();
                setModeAtelier('texte');
              }}
              className={`min-h-[44px] rounded-xl border px-2.5 py-2 text-xs font-extrabold transition-colors ${
                modeAtelier === 'texte'
                  ? 'border-forest bg-forest text-paper'
                  : 'border-line bg-paper text-ink-soft hover:border-forest/45'
              }`}
            >
              النص العلمي ({nb(SUJETS_TEXTE_SCIENTIFIQUE.length)})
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
              className={`min-h-[44px] rounded-xl border px-2.5 py-2 text-xs font-extrabold transition-colors ${
                modeAtelier === 'document'
                  ? 'border-forest bg-forest text-paper'
                  : 'border-line bg-paper text-ink-soft hover:border-forest/45'
              }`}
            >
              تحليل وثيقة ({nb(CAS_ANALYSE_DOCUMENT.length)})
            </button>
            {onOuvrirSyntheses && (
              <button
                type="button"
                data-testid="bani-btn-syntheses"
                onClick={() => {
                  sonClic();
                  onOuvrirSyntheses();
                }}
                className="min-h-[44px] rounded-xl border border-line bg-paper px-2.5 py-2 text-xs font-extrabold text-ink-soft transition-colors hover:border-forest/45 hover:text-forest"
              >
                التركيب الحرّ (11)
              </button>
            )}
          </div>
        </header>

        {modeAtelier === 'document' ? (
          <section className="space-y-4" data-testid="labo-analyse-document">
            <div className="flex flex-wrap gap-1.5">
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
                    }}
                    className={`chip text-xs font-bold ${
                      actif ? 'border-forest bg-forest text-paper' : 'bg-paper text-ink-soft'
                    }`}
                  >
                    الوحدة {nb(c.uniteNumero)} · {c.typeExercice === 'hypothese' ? 'فرضية' : 'تحليل'}
                  </button>
                );
              })}
            </div>

            <div className="carte p-4 sm:p-5">
              <p className="oeil">
                الوحدة {nb(casDoc.uniteNumero)} ·{' '}
                {casDoc.typeExercice === 'hypothese' ? 'تحليل + اقتراح فرضية' : 'تحليل مقارن + استنتاج'}
              </p>
              <h2 className="font-naskh mt-1 text-lg font-black text-ink">{casDoc.titre}</h2>
              <div className="mt-3">
                <SchemasUltimesSvg id={casDoc.schemaId} />
              </div>
              <div className="mt-3 rounded-xl border border-forest/25 bg-sage-soft/40 p-3">
                <p className="text-xs font-extrabold text-forest">التعليمة</p>
                <p className="mt-1 text-sm font-bold leading-relaxed text-ink">{casDoc.consigne}</p>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    sonClic();
                    setTexteDoc(casDoc.amorceAr);
                  }}
                  className="btn-mini text-xs font-bold text-forest"
                >
                  أدرج هيكل الجملة المنهجية ←
                </button>
              </div>

              <textarea
                data-testid="labo-doc-input"
                value={texteDoc}
                onChange={(e) => setTexteDoc(e.target.value)}
                rows={6}
                dir="rtl"
                spellCheck={false}
                placeholder="اكتب تحليلك للوثيقة مع القيم والشاهد ثمّ الاستنتاج أو الفرضية…"
                className="mt-3 w-full rounded-xl border border-line bg-bg p-3.5 text-sm leading-relaxed text-ink focus:border-forest focus:outline-none"
              />

              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  data-testid="labo-doc-eval-btn"
                  onClick={() => {
                    sonClic();
                    const r = evaluerAnalyseDocument(texteDoc, casDoc);
                    setRapportDoc(r);
                    if (r.noteSur3 >= 2.25) sonJuste();
                  }}
                  className="btn btn-primary min-h-[44px] flex-1 text-xs"
                >
                  قيّم صياغتي المنهجية الآن ←
                </button>
                <button
                  type="button"
                  onClick={() => setModeleDocVisible((v) => !v)}
                  className="btn btn-secondary min-h-[44px] px-4 text-xs"
                >
                  {modeleDocVisible ? 'أخفِ الإجابة النموذجية' : 'قارن بالنموذج'}
                </button>
              </div>

              {rapportDoc && (
                <div className="mt-4 rounded-xl border border-forest/30 bg-sage-soft/25 p-4 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-extrabold text-forest">تقييم المنهجية المحلي</span>
                    <span dir="ltr" style={LTR_ISOLATE} className="tnum text-base font-black text-ink">
                      {rapportDoc.noteSur3.toFixed(2)} / 3
                    </span>
                  </div>
                  <p className="mt-1.5 font-bold text-ink">{rapportDoc.conseilPrincipal}</p>
                  <div className="mt-3 grid gap-1.5 sm:grid-cols-2">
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
                    <p className="mt-2.5 text-[11px] font-bold text-clay">
                      مفاهيم علمية ناقصة ({nb(rapportDoc.motsPresents)}/{nb(rapportDoc.motsTotal)}):{' '}
                      {rapportDoc.manquants.join(' · ')}
                    </p>
                  )}
                </div>
              )}

              {modeleDocVisible && (
                <div className="mt-3 rounded-xl border border-gold/40 bg-gold-soft/25 p-3.5 text-xs leading-relaxed text-ink">
                  <p className="font-extrabold text-forest-deep">صياغة نموذجية (ONEC)</p>
                  <p className="mt-1.5 whitespace-pre-line">{casDoc.modeleAr}</p>
                </div>
              )}
            </div>
          </section>
        ) : (
        <>
        {/* شريط اختيار الوحدة (يغطّي جميع الوحدات u1–u7 وu9–u11) */}
        <div
          className="mb-2.5 flex gap-1.5 overflow-x-auto pb-1"
          role="tablist"
          aria-label="اختر وحدة النص العلمي"
        >
          {unitesDisponibles.map((u) => {
            const actif = u.id === filtreUnite;
            return (
              <button
                key={u.id}
                type="button"
                role="tab"
                aria-selected={actif}
                onClick={() => {
                  sonClic();
                  setFiltreUnite(u.id);
                  const premier = SUJETS_TEXTE_SCIENTIFIQUE.find((s) => s.uniteId === u.id);
                  if (premier) changerSujet(premier.id);
                }}
                className={`min-h-[44px] shrink-0 whitespace-nowrap rounded-xl border px-3 py-1.5 text-right text-xs font-extrabold transition-colors ${
                  actif
                    ? 'border-forest bg-forest text-paper'
                    : 'border-line bg-paper text-ink-soft hover:border-forest/50'
                }`}
              >
                <span className="block">الوحدة {nb(u.numero)}</span>
                <span
                  className={`tnum block text-[10.5px] font-bold ${
                    actif ? 'text-paper/85' : 'text-mute'
                  }`}
                >
                  {u.count > 1
                    ? `${nb(u.count)} مواضيع`
                    : (NOMS_COURTS_UNITES[u.id] ?? u.titre)}
                </span>
              </button>
            );
          })}
        </div>

        {/* اختيار الموضوع داخل الوحدة إن كان فيها أكثر من موضوع */}
        {sujetsFiltres.length > 1 && (
          <div className="mb-4 flex flex-wrap gap-1.5">
            {sujetsFiltres.map((s, idx) => {
              const actif = s.id === sujet.id;
              const prog = etat.textesScientifiques?.[s.id];
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => changerSujet(s.id)}
                  className={`rounded-xl border px-3 py-2 text-right text-xs font-bold leading-snug transition-colors ${
                    actif
                      ? 'border-forest bg-sage-soft/70 text-forest-deep'
                      : 'border-line bg-paper text-ink-soft hover:border-forest/45'
                  }`}
                >
                  الموضوع {nb(idx + 1)}: {s.titre}
                  {prog && (
                    <span className="ms-1 tnum text-[10px] text-forest">
                      ({prog.meilleurScore5.toFixed(1)}/5)
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* بطاقة السياق والتعليمة */}
        <section className="carte mb-4 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-mute">
            <span>
              الوحدة {nb(sujet.uniteNumero)} · {sujet.uniteTitre}
            </span>
            <span className="tnum font-extrabold text-honey-ink">
              {nb(sujet.concepts.length)} مصطلحات مفتاحية · 5 نقاط
            </span>
          </div>
          <h2 className="font-naskh mt-2 text-xl font-black text-ink">{sujet.titre}</h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">{sujet.contexte}</p>
          <div className="mt-3 rounded-xl border border-forest/25 bg-sage-soft/40 p-3">
            <p className="text-xs font-extrabold text-forest">التعليمة الرسمية</p>
            <p className="mt-1 text-sm font-bold leading-relaxed text-ink">{sujet.consigne}</p>
          </div>
        </section>

        {/* دليل البناء خطوة بخطوة (مطوي/مفتوح لمن يتجمّد أمام الورقة البيضاء) */}
        <section className="carte mb-4 p-4">
          <button
            type="button"
            onClick={() => setGuideOuvert((v) => !v)}
            aria-expanded={guideOuvert}
            className="flex min-h-[40px] w-full items-center justify-between gap-2 text-right"
          >
            <span className="inline-flex items-center gap-2 text-sm font-extrabold text-ink">
              <BookOpen className="h-4 w-4 text-forest" aria-hidden="true" />
              <span>دليل البناء خطوة بخطوة (إذا تجمّدت أمام الورقة)</span>
            </span>
            <span className="text-xs font-bold text-forest">
              {guideOuvert ? 'إخفاء' : 'إظهار'}
            </span>
          </button>

          {guideOuvert && (
            <div className="mt-3 space-y-2.5 border-t border-line pt-3 text-xs leading-relaxed">
              <div>
                <p className="font-extrabold text-forest">1. المقدّمة + طرح المشكل (0.75 ن)</p>
                <p className="mt-0.5 text-ink-soft">{sujet.guidePlan.intro}</p>
                <p className="mt-0.5 font-bold text-ink">المشكل: {sujet.guidePlan.probleme}</p>
              </div>
              <div>
                <p className="font-extrabold text-forest">2. عناصر العرض الأساسية (3.25 ن + 0.5 ن روابط)</p>
                <ul className="mt-1 list-disc space-y-1 ps-5 text-ink-soft">
                  {sujet.guidePlan.pointsCles.map((pt, idx) => (
                    <li key={idx}>{pt}</li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="font-extrabold text-forest">3. الخاتمة الموجزة (0.5 ن)</p>
                <p className="mt-0.5 text-ink-soft">{sujet.guidePlan.conclusion}</p>
              </div>
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => insererGabarit('intro')}
                  className="btn-mini min-h-[40px] text-xs"
                >
                  + أضف قالب المقدّمة والمشكل
                </button>
                <button
                  type="button"
                  onClick={() => insererGabarit('corps')}
                  className="btn-mini min-h-[40px] text-xs"
                >
                  + أضف روابط العرض
                </button>
                <button
                  type="button"
                  onClick={() => insererGabarit('conclusion')}
                  className="btn-mini min-h-[40px] text-xs"
                >
                  + أضف بداية الخاتمة
                </button>
              </div>
            </div>
          )}
        </section>

        {/* محرّر النص العلمي */}
        <section className="carte mb-4 p-4 sm:p-5">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="bani-texte-area" className="text-xs font-extrabold text-ink">
              نصّك العلمي (يمكنك الكتابة بالعربية مع الرموز مثل ADN · ARNm · ATP · pH)
            </label>
            <span className="tnum text-xs font-bold text-mute">
              {nb(analyseLive.nbMots)} كلمة
            </span>
          </div>

          <textarea
            id="bani-texte-area"
            data-testid="bani-textarea"
            value={texte}
            onChange={(e) => {
              setTexte(e.target.value);
              if (rapportValide) setRapportValide(null);
            }}
            rows={10}
            dir="rtl"
            spellCheck={false}
            placeholder="اكتب المقدّمة ثمّ اطرح المشكل العلمي (؟)، بعدها اشرح الآلية في العرض باستعمال الروابط السببية (لأنّ، ممّا يؤدّي إلى، وبالتالي)، واختم بـ «خلاصة: …»"
            className="w-full rounded-2xl border border-line bg-bg p-4 text-sm leading-relaxed text-ink focus:border-forest focus:outline-none"
          />

          {/* شريط مؤشّر فوري للبنية الأربعة أثناء الكتابة */}
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-bold">
            {(
              [
                ['مقدّمة', analyseLive.structure.introduction],
                ['طرح المشكل (؟)', analyseLive.structure.probleme],
                ['عرض بالآليات', analyseLive.structure.corps],
                ['خاتمة', analyseLive.structure.conclusion],
              ] as const
            ).map(([label, ok]) => (
              <span
                key={label}
                className={`inline-flex items-center gap-1 ${
                  ok ? 'text-forest' : 'text-mute'
                }`}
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

          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              data-testid="bani-analyser-btn"
              onClick={lancerAnalyse}
              disabled={analyseLive.nbMots < 5}
              className="btn btn-primary inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 text-sm disabled:opacity-50"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>قيّم نصّي واكشف الكلمات الناقصة</span>
            </button>
            <button
              type="button"
              onClick={() => {
                sonClic();
                setModeleVisible((v) => !v);
              }}
              className="btn btn-secondary inline-flex min-h-[46px] items-center justify-center gap-2 px-4 text-xs font-extrabold"
            >
              {modeleVisible ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{modeleVisible ? 'أخفِ النموذج' : 'قارن بالنموذج الكامل'}</span>
            </button>
          </div>
          {analyseLive.nbMots < 5 && (
            <p className="mt-2 text-xs text-mute">
              اكتب 5 كلمات على الأقل لتفعيل التحليل المحلي وكشف الكلمات المفتاحية.
            </p>
          )}
        </section>

        {/* بطاقة تقرير التحليل المحلي */}
        {rapport && (
          <section
            className="carte mb-4 border-forest/35 bg-paper p-5"
            data-testid="bani-rapport"
            aria-label="تقرير تقييم النص العلمي"
          >
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="oeil">تقدير محلّي على سلم التمرين الأول (0.25 ن)</p>
                  <span
                    data-testid="bani-points-proteges"
                    className="rounded-full bg-forest px-2.5 py-0.5 text-[11px] font-black text-paper"
                  >
                    {
                      construireVictoireBac({
                        type: 'texte',
                        noteSur5: rapport.noteEstimeeSur5,
                        structureOk: rapport.structureComplete,
                        presents: rapport.presents,
                        total: rapport.totalConcepts,
                      }).pointsTexte
                    }
                  </span>
                </div>
                <p className="mt-1 text-sm font-bold text-ink">{rapport.verdictAr}</p>
              </div>
              <div className="rounded-2xl border border-forest/30 bg-sage-soft/50 px-4 py-2 text-center">
                <span
                  dir="ltr"
                  style={LTR_ISOLATE}
                  className="font-naskh tnum block text-2xl font-black text-forest"
                >
                  {rapport.noteEstimeeSur5.toFixed(2)} / 5
                </span>
                <span className="text-[11px] font-bold text-mute">تقدير تدريبي</span>
              </div>
            </div>

            {/* عرض بصري «قبل ← بعد»: نصّك مع تظليل فوري للمصطلحات العلمية المكتشفة + أهم خطوتين للترقية */}
            {(() => {
              const termesDetectes = rapport.concepts
                .filter((c) => c.present && c.termeTrouve)
                .map((c) => c.termeTrouve as string);
              const segments = surlignerSegmentsTexte(texte, termesDetectes);
              const topManquants = extraireTopManquants(rapport);
              return (
                <div className="mt-4 space-y-3" data-testid="bani-avant-apres">
                  <div className="rounded-2xl border border-line bg-bg/75 p-3.5">
                    <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-extrabold text-forest-deep">
                        نصّك المحلَّل (الكلمات العلمية المكتشفة مظلَّلة بالأخضر)
                      </span>
                      <span className="tnum font-bold text-mute">
                        {nb(termesDetectes.length)} مصطلحًا بارزًا
                      </span>
                    </div>
                    <p className="whitespace-pre-wrap text-sm leading-relaxed text-ink">
                      {segments.map((seg, i) =>
                        seg.surligne ? (
                          <mark
                            key={i}
                            className="rounded-md bg-sage px-1 py-0.5 font-extrabold text-forest-deep"
                          >
                            {seg.texte}
                          </mark>
                        ) : (
                          <span key={i}>{seg.texte}</span>
                        ),
                      )}
                    </p>
                  </div>

                  {topManquants.length > 0 && (
                    <div
                      data-testid="bani-top-ameliorations"
                      className="rounded-2xl border border-honey-line bg-honey-soft/55 p-3.5 text-xs"
                    >
                      <p className="font-extrabold text-honey-ink">
                        أهمّ {topManquants.length === 1 ? 'خطوة' : 'خطوتين'} لرفع نقطتك فورًا (قبل ← بعد):
                      </p>
                      <ul className="mt-2 space-y-2">
                        {topManquants.map((item) => (
                          <li
                            key={item.id}
                            className="rounded-xl border border-honey-line/60 bg-paper px-3 py-2"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="font-extrabold text-ink">{item.titre}</span>
                              <span className="tnum shrink-0 rounded-full bg-forest/12 px-2 py-0.5 text-[11px] font-black text-forest">
                                {item.gainPoints}
                              </span>
                            </div>
                            <p className="mt-1 text-[11.5px] leading-relaxed text-ink-soft">
                              {item.exemple}
                            </p>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              );
            })()}

            {rapport.estHachou && (
              <div className="mt-3 flex items-start gap-2 rounded-xl border border-clay/40 bg-clay/10 p-3 text-xs font-bold text-clay">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  كُشف «حشو مصطلحات» — سرد الكلمات بفواصل دون جمل علمية متماسكة يحدّ النقطة بـ
                  1.5/5 كحدّ أقصى.
                </span>
              </div>
            )}

            {/* شبكة الكلمات المفتاحية: خضراء (موجودة) وحمراء (ناقصة) */}
            <div className="mt-4">
              <div className="mb-2 flex items-baseline justify-between gap-2">
                <h3 className="text-sm font-extrabold text-ink">
                  الكلمات والمفاهيم المفتاحية في سلم المصحّح
                </h3>
                <span className="tnum text-xs font-extrabold text-forest">
                  {nb(rapport.presents)} من {nb(rapport.totalConcepts)} موجودة
                </span>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                {rapport.concepts.map((c) => (
                  <div
                    key={c.id}
                    className={`flex items-start gap-2 rounded-xl border px-3 py-2.5 text-xs ${
                      c.present
                        ? 'border-forest/35 bg-sage-soft/40 text-ink'
                        : 'border-clay/35 bg-clay/8 text-ink'
                    }`}
                  >
                    {c.present ? (
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-forest"
                        aria-hidden="true"
                      />
                    ) : (
                      <XCircle
                        className="mt-0.5 h-4 w-4 shrink-0 text-clay"
                        aria-hidden="true"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="font-extrabold">{c.labelAr}</p>
                      <p className={`mt-0.5 text-[11px] font-bold ${c.present ? 'text-forest' : 'text-clay'}`}>
                        {c.present ? `موجودة ✓ (${c.termeTrouve})` : 'غائبة — أضفها لرفع النقطة'}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* الروابط السببية المكتشفة */}
            <div className="mt-4 rounded-xl border border-line bg-bg p-3 text-xs">
              <p className="font-extrabold text-ink">
                الروابط العلمية والمنطقية المكتشفة ({nb(rapport.structure.connecteursTrouves.length)})
              </p>
              <p className="mt-1 text-ink-soft">
                {rapport.structure.connecteursTrouves.length > 0
                  ? rapport.structure.connecteursTrouves.join(' · ')
                  : 'لم تُستعمل روابط سببية بعد — أضف: لأنّ · ممّا يؤدّي إلى · بفضل · وبالتالي.'}
              </p>
            </div>

            {/* نصائح فورية */}
            {rapport.conseilsAr.length > 0 && (
              <div className="mt-4 rounded-xl border border-honey-line bg-honey-soft/50 p-3.5 text-xs">
                <p className="font-extrabold text-honey-ink">كيف ترفع هذه الإجابة الآن؟</p>
                <ul className="mt-1.5 list-disc space-y-1 ps-5 leading-relaxed text-ink">
                  {rapport.conseilsAr.map((c, idx) => (
                    <li key={idx}>{c}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* الفخاخ الشائعة لهذه الوحدة */}
            <div className="mt-4 rounded-xl border border-clay/30 bg-clay/5 p-3.5 text-xs">
              <p className="font-extrabold text-clay">فخّان يضيّعان نقاط التمرين الأول هنا</p>
              <ul className="mt-1.5 list-disc space-y-1 ps-5 leading-relaxed text-ink-soft">
                {sujet.pieges.map((p, idx) => (
                  <li key={idx}>{p}</li>
                ))}
              </ul>
            </div>

            <p className="mt-3 text-[11px] leading-relaxed text-mute">
              ملاحظة شفّافة: هذا التحليل محلّي بالكلمات المفتاحية والهيكلة لمساعدتك على كشف
              الثغرات قبل الامتحان، وليس بديلًا عن تصحيح الأستاذ البشري.
            </p>

            {/* بطاقة المشاركة إذا كانت النتيجة مشجّعة */}
            {rapport.noteEstimeeSur5 >= 2.5 && (
              <div className="mt-4">
                <BoutonPartagerCarte
                  donnees={{
                    badgeAr: 'باني النص العلمي · التمرين 1',
                    titreAr: sujet.titre,
                    scorePrincipal: `${rapport.noteEstimeeSur5.toFixed(2)} / 5`,
                    sousTitreAr: `كشفتُ ${nb(rapport.presents)} من ${nb(rapport.totalConcepts)} كلمات مفتاحية`,
                    detailsAr: [
                      rapport.structureComplete
                        ? 'الهيكلة الكاملة: مقدّمة · مشكل · عرض · خاتمة ✓'
                        : 'قيد تحسين هيكلة النص العلمي',
                      `الوحدة ${nb(sujet.uniteNumero)} · ${sujet.uniteTitre}`,
                    ],
                    accent: rapport.noteEstimeeSur5 >= 4 ? 'honey' : 'forest',
                  }}
                  nomFichier={`bousala-texte-${sujet.uniteId}.png`}
                />
              </div>
            )}
          </section>
        )}

        {/* النص العلمي النموذجي الكامل (اختياري للمقارنة) */}
        {modeleVisible && (
          <section className="carte border-honey-line bg-paper p-5" aria-label="النص العلمي النموذجي">
            <div className="mb-2 flex items-center gap-2 text-xs font-extrabold text-honey-ink">
              <FileText className="h-4 w-4" aria-hidden="true" />
              <span>النص العلمي النموذجي الكامل (للمقارنة لا للحفظ الحرفي)</span>
            </div>
            <div className="whitespace-pre-line text-sm leading-relaxed text-ink">
              {sujet.modeleComplet}
            </div>
          </section>
        )}
        </>
        )}
      </div>
    </div>
  );
}
