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
  type RapportAnalyseTexte,
} from '../utils/analyseTexteScientifique';
import { nb } from '../utils/dates';
import { sonApplaudissement, sonClic, sonJuste } from '../utils/son';
import BoutonPartagerCarte from './BoutonPartagerCarte';
import { IcoRetour } from './Icones';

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

  const [sujetId, setSujetId] = useState<string>(initial);
  const sujet: SujetTexteScientifique =
    SUJETS_TEXTE_SCIENTIFIQUE.find((s) => s.id === sujetId) ?? SUJETS_TEXTE_SCIENTIFIQUE[0];

  const [texte, setTexte] = useState<string>(
    () => etat.textesScientifiques?.[initial]?.dernierTexte ?? '',
  );
  const [guideOuvert, setGuideOuvert] = useState<boolean>(true);
  const [modeleVisible, setModeleVisible] = useState<boolean>(false);
  const [rapportValide, setRapportValide] = useState<RapportAnalyseTexte | null>(null);
  const conteneurRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = conteneurRef.current;
    if (el && typeof el.scrollTo === 'function') {
      el.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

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
        <div className="mb-4 flex items-center justify-between gap-3">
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
          <p className="text-xs font-extrabold text-forest">
            التمرين الأول · 5 نقاط · تحليل محلي 100%
          </p>
        </div>

        <header className="mb-4">
          <p className="oeil">باني النص العلمي · منهجية ONEC</p>
          <h1 className="titre-1 mt-0.5">باني النص العلمي</h1>
          <p className="petit doux mt-1">
            اكتب فقرتك العلمية كما في ورقة البكالوريا — يكشف التطبيق محليًّا الكلمات المفتاحية
            الموجودة والناقصة، وهيكلة النص (مقدّمة · مشكل · عرض · خاتمة) فورًا بلا إنترنت.
          </p>
        </header>

        {/* شريط اختيار الوحدة (6 نصوص رسمية u1–u6) */}
        <div
          className="mb-4 flex gap-2 overflow-x-auto pb-1"
          role="tablist"
          aria-label="اختر وحدة النص العلمي"
        >
          {SUJETS_TEXTE_SCIENTIFIQUE.map((s) => {
            const actif = s.id === sujet.id;
            const prog = etat.textesScientifiques?.[s.id];
            return (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={actif}
                onClick={() => changerSujet(s.id)}
                className={`min-h-[44px] shrink-0 rounded-xl border px-3 py-2 text-right text-xs font-extrabold transition-colors ${
                  actif
                    ? 'border-forest bg-forest text-paper'
                    : 'border-line bg-paper text-ink-soft hover:border-forest/50'
                }`}
              >
                <span className="block">الوحدة {nb(s.uniteNumero)}</span>
                <span
                  className={`tnum block text-[10.5px] font-bold ${
                    actif ? 'text-paper/85' : 'text-mute'
                  }`}
                >
                  {prog ? `أفضل تقدير ${prog.meilleurScore5.toFixed(2)}/5` : s.uniteTitre.slice(0, 18)}
                </span>
              </button>
            );
          })}
        </div>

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
                <p className="oeil">تقدير محلّي على سلم التمرين الأول (0.25 ن)</p>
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
      </div>
    </div>
  );
}
