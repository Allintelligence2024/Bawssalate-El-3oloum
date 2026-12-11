// محرّك الباك التفاعلي بـ «منهجية البوصلة» (3 بروفيلات مخصّصة حسب التمرين: 5 ن · 7 ن · 8 ن)
// + جسر الدرس الفوري («تذكير 20 ثانية») دون مغادرة التمرين + تسجيل تلقائي للأخطاء في errorLog.
// صفر SVG في واجهة التحكم، صفر لوحة مفاتيح إجبارية.

import { useEffect, useMemo, useState } from 'react';
import {
  obtenirProfilBoussole,
  obtenirRappelCours20s,
  type ProfilEx1Boussole,
  type ProfilEx2Boussole,
  type ProfilEx3Boussole,
} from '../../data/bac/boussoleEngine';
import type { ExerciceOfficiel, SujetOfficiel } from '../../data/sujetsOfficiels';
import { nb } from '../../utils/dates';
import {
  enregistrerErreurBoucle,
  type CompetenceONEC,
} from '../../utils/errorLog';
import { sonClic, sonFaux, sonJuste } from '../../utils/son';
import { BdiLtr, ScientificText } from '../BdiLtr';

interface Props {
  sujet: SujetOfficiel;
  exercice: ExerciceOfficiel;
  onPasserPapier: () => void;
  onEtapeChange?: (etapeIdx: number) => void;
}

/** يُرتّب الخيارات بترتيب حتميّ متغيّر حسب المعرّف حتى لا تكون الإجابة الصحيحة دائمًا في الخيار الأول */
function ordonnerDeterministe<T>(
  items: readonly T[],
  seed: string,
): { item: T; originalIdx: number }[] {
  const n = items.length;
  if (n <= 1) return items.map((item, originalIdx) => ({ item, originalIdx }));
  let h = 0;
  for (let i = 0; i < seed.length; i++) {
    h = (h * 31 + seed.charCodeAt(i)) % 997;
  }
  // إزاحة غير صفرية (1..n-1) لئلا تبقى الإجابة الأولى دائمًا في الموضع 0
  const shift = (h % (n - 1)) + 1;
  return items.map((_, i) => {
    const originalIdx = (i + shift) % n;
    return { item: items[originalIdx], originalIdx };
  });
}

/** يُظلّل الكلمات المفتاحية (0.25 ن) بالأخضر داخل النص النموذجي للتمرين 1 */
function TexteAvecMotsCles({
  texte,
  motsCles,
}: {
  texte: string;
  motsCles: string[];
}) {
  const actifs = motsCles.filter((m) => m.trim().length > 1);
  if (actifs.length === 0) return <ScientificText text={texte} />;
  const escaped = actifs
    .sort((a, b) => b.length - a.length)
    .map((m) => m.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const re = new RegExp(`(${escaped.join('|')})`, 'g');
  const parts = texte.split(re);
  return (
    <span>
      {parts.map((part, idx) =>
        idx % 2 === 1 ? (
          <mark
            key={idx}
            className="mx-0.5 rounded-md bg-emerald-500/20 px-1.5 py-0.5 font-extrabold text-emerald-700 dark:text-emerald-200"
          >
            {part}
          </mark>
        ) : (
          <ScientificText key={idx} text={part} />
        ),
      )}
    </span>
  );
}

export default function MoteurBoussoleBac({
  sujet,
  exercice,
  onPasserPapier,
  onEtapeChange,
}: Props) {
  const profil = useMemo(
    () => obtenirProfilBoussole(sujet, exercice),
    [sujet, exercice],
  );
  const rappel20s = useMemo(
    () => obtenirRappelCours20s(profil.uniteId),
    [profil.uniteId],
  );

  const [tiroirCoursOuvert, setTiroirCoursOuvert] = useState(false);
  const [incitationCours, setIncitationCours] = useState(false);

  // إعادة التهيئة عند تبديل الموضوع أو التمرين
  useEffect(() => {
    setTiroirCoursOuvert(false);
    setIncitationCours(false);
    onEtapeChange?.(0);
  }, [sujet.id, exercice.numero]);

  function capturerErreur(params: {
    cleSuffixe: string;
    competence: CompetenceONEC;
    titre: string;
    detail: string;
    piege?: string;
    questionReessai?: string;
    choixReessai?: [string, string, string];
    bonneReponseIndex?: 0 | 1 | 2;
  }) {
    setIncitationCours(true);
    enregistrerErreurBoucle({
      id: `bac:${sujet.id}:e${exercice.numero}:${params.cleSuffixe}`,
      uniteId: profil.uniteId,
      competence: params.competence,
      sourceType: 'bac',
      sourceId: `${sujet.id}:e${exercice.numero}`,
      sujetId: sujet.id,
      exoNum: exercice.numero,
      titre: params.titre,
      detail: params.detail,
      piege: params.piege,
      questionReessai: params.questionReessai,
      choixReessai: params.choixReessai,
      bonneReponseIndex: params.bonneReponseIndex,
    });
  }

  return (
    <div
      data-testid="moteur-boussole-bac"
      data-boussole-profil={profil.type}
      className="space-y-4"
    >
      {/* شريط جسر الدرس السريع (تذكير 20 ثانية دون مغادرة التمرين) */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/55 px-3.5 py-2.5">
        <div className="min-w-0">
          <p className="text-[11px] font-black text-[var(--studio-emerald)]">
            {profil.type === 'ex1'
              ? 'مسار التمرين 1 (5 ن) · استرجاع + بنّاء النصّ العلمي'
              : profil.type === 'ex2'
                ? 'مسار التمرين 2 (7 ن) · استغلال الوثائق + فصل التحليل عن التفسير'
                : 'مسار التمرين 3 (8 ن) · المسعى العلمي (فرضية ← مصادقة ← تركيب)'}
          </p>
        </div>
        <button
          type="button"
          data-testid="btn-bridge-cours-20s"
          onClick={() => {
            sonClic();
            setTiroirCoursOuvert(true);
          }}
          className={`inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-xl border px-3 text-[11px] font-extrabold transition active:scale-[0.98] ${
            incitationCours
              ? 'border-amber-600/50 bg-amber-500/15 text-amber-800 dark:border-amber-400/60 dark:text-amber-200'
              : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)] text-[var(--studio-ink)] hover:border-emerald-500/50'
          }`}
        >
          <span>تذكير 20 ثانية</span>
          <span className="text-[10px] opacity-80">({rappel20s.uniteId.toUpperCase()})</span>
        </button>
      </div>

      {/* نداء هادئ لفتح جسر الدرس عند وقوع أي خطأ */}
      {incitationCours && !tiroirCoursOuvert && (
        <div
          data-testid="bridge-cours-nudge"
          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3.5 py-2 text-xs"
        >
          <span className="font-bold text-[var(--studio-ink)]">
            تعثّرت في فكرة من الدرس؟ افتح «تذكير 20 ثانية» لتثبيتها دون مغادرة الموضوع.
          </span>
          <button
            type="button"
            onClick={() => setTiroirCoursOuvert(true)}
            className="rounded-lg bg-amber-500/20 px-2.5 py-1 text-[11px] font-black text-amber-900 dark:text-amber-200"
          >
            افتح التذكير ←
          </button>
        </div>
      )}

      {profil.type === 'ex1' && (
        <VueProfilEx1
          key={`${sujet.id}-${exercice.numero}-ex1`}
          profil={profil}
          onErreur={capturerErreur}
          onEtapeChange={onEtapeChange}
          onPasserPapier={onPasserPapier}
        />
      )}
      {profil.type === 'ex2' && (
        <VueProfilEx2
          key={`${sujet.id}-${exercice.numero}-ex2`}
          profil={profil}
          onErreur={capturerErreur}
          onEtapeChange={onEtapeChange}
          onPasserPapier={onPasserPapier}
        />
      )}
      {profil.type === 'ex3' && (
        <VueProfilEx3
          key={`${sujet.id}-${exercice.numero}-ex3`}
          profil={profil}
          onErreur={capturerErreur}
          onEtapeChange={onEtapeChange}
          onPasserPapier={onPasserPapier}
        />
      )}

      {/* درج «تذكير 20 ثانية» الفوري دون مغادرة ورقة الباك */}
      {tiroirCoursOuvert && (
        <div
          data-testid="drawer-bridge-cours-20s"
          role="dialog"
          aria-modal="true"
          aria-label="تذكير 20 ثانية من الدرس"
          className="studio-modal-backdrop fixed inset-0 z-[100] flex items-end justify-center p-0 sm:items-center sm:p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setTiroirCoursOuvert(false);
          }}
        >
          <div className="studio-card max-h-[82dvh] w-full max-w-lg overflow-y-auto rounded-b-none rounded-t-3xl p-5 sm:rounded-3xl">
            <div className="flex items-start justify-between gap-3 border-b border-[var(--studio-border)] pb-3">
              <div>
                <p className="text-[11px] font-black text-[var(--studio-emerald)]">
                  جسر الدرس الفوري · 20 ثانية
                </p>
                <h2 className="font-naskh mt-0.5 text-base font-black text-[var(--studio-ink)]">
                  {rappel20s.titre}
                </h2>
              </div>
              <button
                type="button"
                data-testid="btn-close-bridge-20s"
                aria-label="إغلاق التذكير"
                onClick={() => setTiroirCoursOuvert(false)}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] text-sm font-black text-[var(--studio-ink-muted)]"
              >
                ×
              </button>
            </div>

            <div className="mt-4 space-y-2.5 text-xs">
              <div className="rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/60 p-3">
                <p className="font-black text-[var(--studio-emerald)]">1. الشرط</p>
                <p className="mt-1 leading-relaxed text-[var(--studio-ink)]">
                  <ScientificText text={rappel20s.condition} />
                </p>
              </div>
              <div className="rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/60 p-3">
                <p className="font-black text-[var(--studio-emerald)]">2. الآلية</p>
                <p className="mt-1 leading-relaxed text-[var(--studio-ink)]">
                  <ScientificText text={rappel20s.mecanisme} />
                </p>
              </div>
              <div className="rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/60 p-3">
                <p className="font-black text-[var(--studio-emerald)]">3. النتيجة</p>
                <p className="mt-1 leading-relaxed text-[var(--studio-ink)]">
                  <ScientificText text={rappel20s.resultat} />
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {rappel20s.motsCles.map((mc) => (
                  <span
                    key={mc}
                    className="rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-extrabold text-[var(--studio-ink)]"
                  >
                    {mc}
                  </span>
                ))}
              </div>
              <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-[11.5px] font-bold leading-relaxed text-rose-500 dark:text-rose-300">
                فخّ الباك: <ScientificText text={rappel20s.piegeExpress} />
              </p>
            </div>

            <button
              type="button"
              onClick={() => setTiroirCoursOuvert(false)}
              className="studio-cta-primary mt-4 w-full text-sm"
            >
              فهمت — العودة فورًا للتمرين ←
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// البروفيل 1: التمرين الأوّل (5 ن — استرجاع Q1 + بنّاء النص العلمي 3 كتل)
// ═══════════════════════════════════════════════════════════════════════════

function VueProfilEx1({
  profil,
  onErreur,
  onEtapeChange,
  onPasserPapier,
}: {
  profil: ProfilEx1Boussole;
  onErreur: (p: {
    cleSuffixe: string;
    competence: CompetenceONEC;
    titre: string;
    detail: string;
    piege?: string;
    questionReessai?: string;
    choixReessai?: [string, string, string];
    bonneReponseIndex?: 0 | 1 | 2;
  }) => void;
  onEtapeChange?: (idx: number) => void;
  onPasserPapier: () => void;
}) {
  const [cochesQ1, setCochesQ1] = useState<Record<string, boolean>>({});
  const [q1Valide, setQ1Valide] = useState(false);
  const [q1ScoreOk, setQ1ScoreOk] = useState(false);

  const [blocChoix, setBlocChoix] = useState<Record<string, number>>({});
  const [q2Valide, setQ2Valide] = useState(false);

  function validerQ1() {
    sonClic();
    const obligatoires = profil.q1Elements.filter((e) => e.obligatoire);
    const fauxCoches = profil.q1Elements.filter((e) => !e.obligatoire && cochesQ1[e.id]);
    const manquants = obligatoires.filter((e) => !cochesQ1[e.id]);
    const parfait = fauxCoches.length === 0 && manquants.length === 0;
    setQ1Valide(true);
    setQ1ScoreOk(parfait);
    onEtapeChange?.(1);
    if (parfait) {
      sonJuste();
    } else {
      sonFaux();
      onErreur({
        cleSuffixe: 'ex1-q1',
        competence: 'consigne',
        titre: profil.q1Titre,
        detail: profil.q1Explication,
        piege: manquants[0]?.label ?? fauxCoches[0]?.label,
      });
    }
  }

  function choisirBloc(blocId: string, idx: number, bonneIndex: 0 | 1 | 2, label: string, options: [string, string, string]) {
    if (blocChoix[blocId] !== undefined) return;
    setBlocChoix((prev) => ({ ...prev, [blocId]: idx }));
    if (idx === bonneIndex) {
      sonJuste();
    } else {
      sonFaux();
      onErreur({
        cleSuffixe: `ex1-q2-${blocId}`,
        competence: 'texte',
        titre: `النص العلمي · ${label}`,
        detail: `أخطأت في بناء «${label}» ضمن التمرين الأوّل.`,
        piege: options[bonneIndex],
        questionReessai: `اختر الصياغة الصحيحة لـ «${label}»:`,
        choixReessai: options,
        bonneReponseIndex: bonneIndex,
      });
    }
    const nextCount = Object.keys(blocChoix).length + 1;
    if (nextCount >= profil.q2Blocs.length) {
      setQ2Valide(true);
      onEtapeChange?.(2);
    }
  }

  return (
    <div className="space-y-4">
      {/* 1. استرجاع موجّه Q1 (صفر لوحة مفاتيح) */}
      <section data-testid="ex1-q1-card" className="studio-card space-y-3 p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-naskh text-sm font-black text-[var(--studio-ink)] sm:text-base">
            {profil.q1Titre}
          </h3>
          <span className="studio-brass-tag tnum px-2 py-0.5 text-[10.5px]">1.5 ن</span>
        </div>
        <p className="text-xs leading-relaxed text-[var(--studio-ink-muted)]">
          <ScientificText text={profil.q1Consigne} />
        </p>

        <div className="space-y-2">
          {profil.q1Elements.map((el) => {
            const actif = Boolean(cochesQ1[el.id]);
            let cls = actif
              ? 'border-emerald-500/55 bg-[var(--studio-emerald-soft)] text-[var(--studio-ink)]'
              : 'border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/50 text-[var(--studio-ink)]';
            if (q1Valide) {
              if (el.obligatoire && actif) cls = 'border-emerald-500 bg-emerald-500/15 text-[var(--studio-ink)]';
              else if (el.obligatoire && !actif) cls = 'border-amber-500/70 bg-amber-500/12 text-[var(--studio-ink)]';
              else if (!el.obligatoire && actif) cls = 'border-rose-500/70 bg-rose-500/12 text-[var(--studio-ink)]';
            }
            return (
              <button
                key={el.id}
                type="button"
                data-testid={`ex1-q1-chip-${el.id}`}
                disabled={q1Valide}
                onClick={() => setCochesQ1((prev) => ({ ...prev, [el.id]: !prev[el.id] }))}
                className={`flex min-h-[46px] w-full items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-right text-xs font-bold leading-relaxed transition ${cls}`}
              >
                <span>
                  <ScientificText text={el.label} />
                </span>
                <span className="shrink-0 text-[11px] font-black">
                  {q1Valide ? (el.obligatoire ? '✓ واجب' : '✕ دخيل') : actif ? '✓' : '○'}
                </span>
              </button>
            );
          })}
        </div>

        {!q1Valide ? (
          <button
            type="button"
            data-testid="btn-ex1-q1-validate"
            onClick={validerQ1}
            className="studio-cta-primary w-full text-xs sm:text-sm"
          >
            تحقّق من العناصر الإجبارية ←
          </button>
        ) : (
          <div
            role="status"
            className={`rounded-xl border p-3 text-xs leading-relaxed ${
              q1ScoreOk
                ? 'border-emerald-500/40 bg-emerald-500/10 text-[var(--studio-ink)]'
                : 'border-amber-500/45 bg-amber-500/10 text-[var(--studio-ink)]'
            }`}
          >
            <p className="font-black">
              {q1ScoreOk ? 'استرجاع دقيق ومكتمل!' : 'انتبه للعناصر الناقصة أو الدخيلة الملوّنة أعلاه:'}
            </p>
            <p className="mt-1 text-[var(--studio-ink-muted)]">{profil.q1Explication}</p>
          </div>
        )}
      </section>

      {/* 2. بنّاء النصّ العلمي (3 كتل موجّهة + إبراز 0.25 ن بالأخضر) */}
      <section data-testid="ex1-q2-builder" className="studio-card space-y-4 p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-naskh text-sm font-black text-[var(--studio-ink)] sm:text-base">
            {profil.q2Titre}
          </h3>
          <span className="studio-brass-tag tnum px-2 py-0.5 text-[10.5px]">3.5 ن</span>
        </div>

        <div className="space-y-3.5">
          {profil.q2Blocs.map((bloc) => {
            const choix = blocChoix[bloc.id];
            return (
              <div
                key={bloc.id}
                data-testid={`ex1-bloc-${bloc.id}`}
                className="space-y-2 rounded-2xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/35 p-3.5"
              >
                <p className="text-xs font-black text-[var(--studio-emerald)]">{bloc.label}</p>
                <p className="text-[11.5px] font-medium text-[var(--studio-ink-muted)]">
                  {bloc.instruction}
                </p>
                <div className="space-y-2">
                  {ordonnerDeterministe(bloc.options, `${profil.uniteId}:${bloc.id}`).map(
                    ({ item: opt, originalIdx: idx }) => {
                      const sel = choix === idx;
                      const bon = idx === bloc.bonneIndex;
                      let st =
                        'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink)] hover:border-emerald-500/45';
                      if (choix !== undefined) {
                        if (bon) st = 'border-emerald-500 bg-emerald-500/12 text-[var(--studio-ink)]';
                        else if (sel) st = 'border-rose-500/70 bg-rose-500/12 text-[var(--studio-ink)]';
                        else
                          st =
                            'border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/30 text-[var(--studio-ink-muted)] opacity-60';
                      }
                      return (
                        <button
                          key={idx}
                          type="button"
                          data-testid={`ex1-bloc-${bloc.id}-opt-${idx}`}
                          disabled={choix !== undefined}
                          onClick={() =>
                            choisirBloc(bloc.id, idx, bloc.bonneIndex, bloc.label, bloc.options)
                          }
                          className={`min-h-[44px] w-full rounded-xl border px-3 py-2.5 text-right text-xs font-bold leading-relaxed transition ${st}`}
                        >
                          <ScientificText text={opt} />
                        </button>
                      );
                    },
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* النصّ النموذجي مع تظليل الكلمات المفتاحية (0.25 ن) بالأخضر */}
        {q2Valide && (
          <div
            data-testid="ex1-model-text-highlighted"
            className="space-y-3 rounded-2xl border border-emerald-500/40 bg-emerald-500/8 p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-black text-[var(--studio-emerald)]">
                النصّ النموذجي — الكلمات المفتاحية المظلّلة بـ <BdiLtr>0.25</BdiLtr> ن:
              </p>
              <span className="studio-brass-tag tnum px-2 py-0.5 text-[10px]">
                {nb(profil.motsCles025.length)} كلمات مفتاحية
              </span>
            </div>
            <p className="text-xs leading-loose text-[var(--studio-ink)] sm:text-[13px]">
              <TexteAvecMotsCles texte={profil.texteModele} motsCles={profil.motsCles025} />
            </p>
            <button
              type="button"
              onClick={onPasserPapier}
              className="studio-btn-quiet w-full text-xs font-extrabold"
            >
              انتقل لوضع «ورقة وقلم» لتنقيط نفسك بـ 0.25 ن ←
            </button>
          </div>
        )}
      </section>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// البروفيل 2: التمرين الثاني (7 ن — مكبّر الوثيقة 1-2-3 + فصل التحليل عن التفسير + الربط)
// ═══════════════════════════════════════════════════════════════════════════

function VueProfilEx2({
  profil,
  onErreur,
  onEtapeChange,
  onPasserPapier,
}: {
  profil: ProfilEx2Boussole;
  onErreur: (p: {
    cleSuffixe: string;
    competence: CompetenceONEC;
    titre: string;
    detail: string;
    piege?: string;
    questionReessai?: string;
    choixReessai?: [string, string, string];
    bonneReponseIndex?: 0 | 1 | 2;
  }) => void;
  onEtapeChange?: (idx: number) => void;
  onPasserPapier: () => void;
}) {
  const [repereActif, setRepereActif] = useState<1 | 2 | 3>(1);
  const [choixAnalyse, setChoixAnalyse] = useState<string | null>(null);
  const [alerteExplication, setAlerteExplication] = useState<string | null>(null);
  const [choixDeduction, setChoixDeduction] = useState<number | null>(null);
  const [choixLiaison, setChoixLiaison] = useState<number | null>(null);

  const repereCourant = profil.reperes.find((r) => r.numero === repereActif) ?? profil.reperes[0];
  const analyseReussie =
    choixAnalyse !== null &&
    Boolean(profil.analyseOptions.find((o) => o.id === choixAnalyse)?.estAnalyse);

  function choisirAnalyse(opt: ProfilEx2Boussole['analyseOptions'][number]) {
    if (analyseReussie) return;
    setChoixAnalyse(opt.id);
    if (opt.estAnalyse) {
      sonJuste();
      setAlerteExplication(null);
      onEtapeChange?.(1);
    } else {
      sonFaux();
      setAlerteExplication(opt.feedback);
      const opts = profil.analyseOptions.map((o) => o.texte) as [string, string, string];
      const bonIdx = Math.max(0, profil.analyseOptions.findIndex((o) => o.estAnalyse)) as 0 | 1 | 2;
      onErreur({
        cleSuffixe: 'ex2-analyse-vs-explication',
        competence: 'documents',
        titre: opt.estPiegeExplication
          ? 'خلط بين التحليل والتفسير (0.50 ن)'
          : 'قراءة ناقصة للوثيقة',
        detail: opt.feedback,
        piege: opt.texte,
        questionReessai: profil.analyseQuestion,
        choixReessai: opts,
        bonneReponseIndex: bonIdx,
      });
    }
  }

  function choisirDeduction(idx: number) {
    if (choixDeduction !== null) return;
    setChoixDeduction(idx);
    onEtapeChange?.(2);
    if (idx === profil.bonneDeductionIndex) {
      sonJuste();
    } else {
      sonFaux();
      onErreur({
        cleSuffixe: 'ex2-deduction',
        competence: 'documents',
        titre: 'الاستنتاج الجزئي للوثيقة',
        detail: 'الاستنتاج يجب أن يترجم الدلالة المباشرة للتحليل دون مبالغة.',
        piege: profil.deductionOptions[profil.bonneDeductionIndex],
        questionReessai: profil.deductionQuestion,
        choixReessai: profil.deductionOptions,
        bonneReponseIndex: profil.bonneDeductionIndex,
      });
    }
  }

  function choisirLiaison(idx: number) {
    if (choixLiaison !== null) return;
    setChoixLiaison(idx);
    onEtapeChange?.(3);
    if (idx === profil.bonneLiaisonIndex) {
      sonJuste();
    } else {
      sonFaux();
      onErreur({
        cleSuffixe: 'ex2-liaison',
        competence: 'consigne',
        titre: 'سلسلة الربط (الشكل أ + الشكل ب)',
        detail: 'المهمّة المركّبة تتطلّب ربط استنتاج الشكل (أ) باستنتاج الشكل (ب).',
        piege: profil.liaisonOptions[profil.bonneLiaisonIndex],
        questionReessai: profil.liaisonPrompt,
        choixReessai: profil.liaisonOptions,
        bonneReponseIndex: profil.bonneLiaisonIndex,
      });
    }
  }

  return (
    <div className="space-y-4">
      {/* 1. مكبّر الوثيقة بالمعالم المرقّمة (1، 2، 3) */}
      <section data-testid="ex2-loupe-card" className="studio-card space-y-3 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-naskh text-sm font-black text-[var(--studio-ink)] sm:text-base">
            1. مكبّر الوثيقة (المناطق الحرجة)
          </h3>
          <span className="studio-brass-tag px-2 py-0.5 text-[10px]">معالم 1 · 2 · 3</span>
        </div>
        <p className="text-xs font-medium text-[var(--studio-ink-muted)]">
          <ScientificText text={profil.docTitre} />
        </p>

        <div className="grid grid-cols-3 gap-2" role="tablist" aria-label="معالم الوثيقة الحرجة">
          {profil.reperes.map((r) => {
            const actif = r.numero === repereActif;
            return (
              <button
                key={r.numero}
                type="button"
                role="tab"
                aria-selected={actif}
                data-testid={`ex2-marker-${r.numero}`}
                onClick={() => {
                  sonClic();
                  setRepereActif(r.numero);
                }}
                className={`flex min-h-[44px] flex-col items-center justify-center rounded-xl border px-2 py-2 text-center transition ${
                  actif
                    ? 'border-emerald-500 bg-[var(--studio-emerald-soft)] text-[var(--studio-ink)]'
                    : 'border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/50 text-[var(--studio-ink-muted)]'
                }`}
              >
                <span className="tnum grid h-6 w-6 place-items-center rounded-full bg-[var(--studio-emerald)] text-[11px] font-black text-white">
                  {nb(r.numero)}
                </span>
                <span className="mt-1 line-clamp-1 text-[10.5px] font-extrabold">{r.titre}</span>
              </button>
            );
          })}
        </div>

        <div
          data-testid="ex2-marker-detail"
          className="rounded-xl border border-emerald-500/30 bg-[var(--studio-surface-muted)]/55 p-3.5 text-xs"
        >
          <p className="font-black text-[var(--studio-emerald)]">
            المعلم {nb(repereCourant.numero)} · {repereCourant.zone}
          </p>
          <p className="mt-1 leading-relaxed text-[var(--studio-ink)]">
            <ScientificText text={repereCourant.observation} />
          </p>
        </div>
      </section>

      {/* 2. الفصل الصارم بين التحليل والتفسير */}
      <section data-testid="ex2-analyse-guard" className="studio-card space-y-3 p-4 sm:p-5">
        <h3 className="font-naskh text-sm font-black text-[var(--studio-ink)] sm:text-base">
          2. التحليل دون تفسير مبكّر
        </h3>
        <p className="text-xs font-semibold text-[var(--studio-ink-muted)]">
          <ScientificText text={profil.analyseQuestion} />
        </p>

        <div className="space-y-2">
          {ordonnerDeterministe(profil.analyseOptions, `${profil.uniteId}:ex2:analyse`).map(
            ({ item: opt }) => {
              const sel = choixAnalyse === opt.id;
              let st =
                'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink)] hover:border-emerald-500/45';
              if (sel && opt.estAnalyse) st = 'border-emerald-500 bg-emerald-500/12 text-[var(--studio-ink)]';
              else if (sel && !opt.estAnalyse) st = 'border-rose-500 bg-rose-500/15 text-[var(--studio-ink)]';
              return (
                <button
                  key={opt.id}
                  type="button"
                  data-testid={`ex2-analyse-opt-${opt.id}`}
                  onClick={() => choisirAnalyse(opt)}
                  className={`min-h-[48px] w-full rounded-xl border px-3.5 py-2.5 text-right text-xs font-bold leading-relaxed transition ${st}`}
                >
                  <ScientificText text={opt.texte} />
                </button>
              );
            },
          )}
        </div>

        {alerteExplication && (
          <div
            role="alert"
            data-testid="ex2-explication-trap-alert"
            className="rounded-xl border border-rose-500/50 bg-rose-500/12 p-3 text-xs font-bold leading-relaxed text-rose-500 dark:text-rose-300"
          >
            <ScientificText text={alerteExplication} />
          </div>
        )}

        {analyseReussie && (
          <div className="space-y-3 border-t border-[var(--studio-border)] pt-3">
            <p className="text-xs font-black text-[var(--studio-emerald)]">
              ✓ تحليل سليم — الآن اختر الاستنتاج الجزئي:
            </p>
            <p className="text-xs font-semibold text-[var(--studio-ink-muted)]">
              <ScientificText text={profil.deductionQuestion} />
            </p>
            <div className="space-y-2">
              {profil.deductionOptions.map((opt, idx) => {
                const sel = choixDeduction === idx;
                const bon = idx === profil.bonneDeductionIndex;
                let st = 'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink)]';
                if (choixDeduction !== null) {
                  if (bon) st = 'border-emerald-500 bg-emerald-500/12 text-[var(--studio-ink)]';
                  else if (sel) st = 'border-rose-500/70 bg-rose-500/12 text-[var(--studio-ink)]';
                  else st = 'opacity-60 border-[var(--studio-border)]';
                }
                return (
                  <button
                    key={idx}
                    type="button"
                    data-testid={`ex2-deduction-opt-${idx}`}
                    disabled={choixDeduction !== null}
                    onClick={() => choisirDeduction(idx)}
                    className={`min-h-[44px] w-full rounded-xl border px-3.5 py-2.5 text-right text-xs font-bold leading-relaxed transition ${st}`}
                  >
                    <ScientificText text={opt} />
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* 3. سلسلة الربط النهائية (استنتاج أ + استنتاج ب = الجواب النهائي) */}
      <section data-testid="ex2-liaison-card" className="studio-card space-y-3 p-4 sm:p-5">
        <h3 className="font-naskh text-sm font-black text-[var(--studio-ink)] sm:text-base">
          3. سلسلة الربط النهائية (الشكل أ + الشكل ب)
        </h3>
        <div className="grid gap-2 sm:grid-cols-2">
          <div className="rounded-xl border border-emerald-500/25 bg-[var(--studio-surface-muted)]/60 p-2.5 text-[11.5px] font-bold text-[var(--studio-ink)]">
            <ScientificText text={profil.liaisonFormuleA} />
          </div>
          <div className="rounded-xl border border-emerald-500/25 bg-[var(--studio-surface-muted)]/60 p-2.5 text-[11.5px] font-bold text-[var(--studio-ink)]">
            <ScientificText text={profil.liaisonFormuleB} />
          </div>
        </div>
        <p className="text-xs font-semibold text-[var(--studio-ink-muted)]">
          <ScientificText text={profil.liaisonPrompt} />
        </p>
        <div className="space-y-2">
          {profil.liaisonOptions.map((opt, idx) => {
            const sel = choixLiaison === idx;
            const bon = idx === profil.bonneLiaisonIndex;
            let st = 'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink)] hover:border-emerald-500/45';
            if (choixLiaison !== null) {
              if (bon) st = 'border-emerald-500 bg-emerald-500/12 text-[var(--studio-ink)]';
              else if (sel) st = 'border-rose-500/70 bg-rose-500/12 text-[var(--studio-ink)]';
              else st = 'opacity-60 border-[var(--studio-border)]';
            }
            return (
              <button
                key={idx}
                type="button"
                data-testid={`ex2-liaison-opt-${idx}`}
                disabled={choixLiaison !== null}
                onClick={() => choisirLiaison(idx)}
                className={`min-h-[46px] w-full rounded-xl border px-3.5 py-2.5 text-right text-xs font-bold leading-relaxed transition ${st}`}
              >
                <ScientificText text={opt} />
              </button>
            );
          })}
        </div>

        {choixLiaison !== null && (
          <button
            type="button"
            onClick={onPasserPapier}
            className="studio-btn-quiet w-full text-xs font-extrabold"
          >
            أكملت الربط — افتح شبكة التصحيح 0.25 ن (ورقة وقلم) ←
          </button>
        )}
      </section>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// البروفيل 3: التمرين الثالث (8 ن — مخبر الفرضيات + المصادقة بالأدلّة + تركيب 4 خانات)
// ═══════════════════════════════════════════════════════════════════════════

function VueProfilEx3({
  profil,
  onErreur,
  onEtapeChange,
  onPasserPapier,
}: {
  profil: ProfilEx3Boussole;
  onErreur: (p: {
    cleSuffixe: string;
    competence: CompetenceONEC;
    titre: string;
    detail: string;
    piege?: string;
    questionReessai?: string;
    choixReessai?: [string, string, string];
    bonneReponseIndex?: 0 | 1 | 2;
  }) => void;
  onEtapeChange?: (idx: number) => void;
  onPasserPapier: () => void;
}) {
  const [hypoChoix, setHypoChoix] = useState<string | null>(null);
  const [preuvesCoches, setPreuvesCoches] = useState<Record<string, boolean>>({});
  const [preuvesValidees, setPreuvesValidees] = useState(false);
  const [slotsChoix, setSlotsChoix] = useState<Record<number, string>>({});

  const hypoChoisie = profil.hypotheses.find((h) => h.id === hypoChoix);

  function choisirHypothese(h: ProfilEx3Boussole['hypotheses'][number]) {
    setHypoChoix(h.id);
    onEtapeChange?.(1);
    if (h.statut === 'valide') {
      sonJuste();
    } else {
      sonFaux();
      const opts = profil.hypotheses.map((x) => x.texte) as [string, string, string];
      const bonIdx = Math.max(0, profil.hypotheses.findIndex((x) => x.statut === 'valide')) as 0 | 1 | 2;
      onErreur({
        cleSuffixe: 'ex3-hypothese',
        competence: 'demarche',
        titre: 'مخبر الفرضيات (التمرين 3)',
        detail: h.raisonOnec,
        piege: h.texte,
        questionReessai: 'أيّ فرضية وجيهة يقبلها مصحّح ONEC؟',
        choixReessai: opts,
        bonneReponseIndex: bonIdx,
      });
    }
  }

  function validerPreuves() {
    sonClic();
    const ok = profil.preuves.every((p) => Boolean(preuvesCoches[p.id]) === p.estPreuveValide);
    setPreuvesValidees(true);
    onEtapeChange?.(2);
    if (ok) {
      sonJuste();
    } else {
      sonFaux();
      onErreur({
        cleSuffixe: 'ex3-validation',
        competence: 'demarche',
        titre: 'المصادقة على الفرضية بالأدلّة',
        detail: profil.verdictValidation,
      });
    }
  }

  function choisirSlot(slotIdx: number, valeur: string, bonne: string, label: string, choix: [string, string, string]) {
    if (slotsChoix[slotIdx]) return;
    setSlotsChoix((prev) => ({ ...prev, [slotIdx]: valeur }));
    if (valeur === bonne) {
      sonJuste();
    } else {
      sonFaux();
      const bonIdx = Math.max(0, choix.indexOf(bonne)) as 0 | 1 | 2;
      onErreur({
        cleSuffixe: `ex3-slot-${slotIdx}`,
        competence: 'demarche',
        titre: `التركيب الوظيفي · ${label}`,
        detail: `الإجابة الدقيقة للخانة هي: ${bonne}`,
        questionReessai: label,
        choixReessai: choix,
        bonneReponseIndex: bonIdx,
      });
    }
    if (Object.keys(slotsChoix).length + 1 >= profil.syntheseSlots.length) {
      onEtapeChange?.(3);
    }
  }

  const tousSlotsRemplis = Object.keys(slotsChoix).length >= profil.syntheseSlots.length;

  return (
    <div className="space-y-4">
      {/* الجزء 1: مخبر الفرضيات */}
      <section data-testid="ex3-hypothesis-lab" className="studio-card space-y-3 p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-naskh text-sm font-black text-[var(--studio-ink)] sm:text-base">
            1. مخبر الفرضيات (اختيار الفرضية الوجيهة)
          </h3>
          <span className="studio-brass-tag px-2 py-0.5 text-[10px]">الجزء 1</span>
        </div>
        <p className="text-xs leading-relaxed text-[var(--studio-ink-muted)]">
          <ScientificText text={profil.part1Contexte} />
        </p>

        <div className="space-y-2">
          {ordonnerDeterministe(profil.hypotheses, `${profil.uniteId}:ex3:hypo`).map(({ item: h }) => {
            const sel = hypoChoix === h.id;
            let st = 'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink)] hover:border-emerald-500/45';
            if (sel && h.statut === 'valide') st = 'border-emerald-500 bg-emerald-500/12 text-[var(--studio-ink)]';
            else if (sel && h.statut !== 'valide') st = 'border-rose-500 bg-rose-500/12 text-[var(--studio-ink)]';
            return (
              <button
                key={h.id}
                type="button"
                data-testid={`ex3-hypo-${h.id}`}
                onClick={() => choisirHypothese(h)}
                className={`min-h-[48px] w-full rounded-xl border px-3.5 py-2.5 text-right text-xs font-bold leading-relaxed transition ${st}`}
              >
                <ScientificText text={h.texte} />
              </button>
            );
          })}
        </div>

        {hypoChoisie && (
          <div
            role="status"
            data-testid="ex3-hypo-feedback"
            className={`rounded-xl border p-3 text-xs leading-relaxed ${
              hypoChoisie.statut === 'valide'
                ? 'border-emerald-500/40 bg-emerald-500/10 text-[var(--studio-ink)]'
                : 'border-rose-500/45 bg-rose-500/10 text-rose-500 dark:text-rose-300'
            }`}
          >
            <p className="font-black">
              {hypoChoisie.statut === 'valide'
                ? 'فرضية وجيهة مقبولة في ONEC ✓'
                : hypoChoisie.statut === 'hors_sujet'
                  ? 'مرفوضة (خارج/مناقضة للسند)'
                  : 'مرفوضة (غير قابلة للاختبار التجريبي)'}
            </p>
            <p className="mt-1">{hypoChoisie.raisonOnec}</p>
          </div>
        )}
      </section>

      {/* الجزء 2: المصادقة بالأدلّة من الوثائق */}
      <section data-testid="ex3-proof-verification" className="studio-card space-y-3 p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-naskh text-sm font-black text-[var(--studio-ink)] sm:text-base">
            2. المصادقة بالأدلّة (الوثائق 2 و3)
          </h3>
          <span className="studio-brass-tag px-2 py-0.5 text-[10px]">الجزء 2</span>
        </div>
        <p className="text-xs font-semibold text-[var(--studio-ink-muted)]">
          <ScientificText text={profil.part2Consigne} />
        </p>

        <div className="space-y-2">
          {profil.preuves.map((p) => {
            const coche = Boolean(preuvesCoches[p.id]);
            let st = coche
              ? 'border-emerald-500/55 bg-[var(--studio-emerald-soft)] text-[var(--studio-ink)]'
              : 'border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/45 text-[var(--studio-ink)]';
            if (preuvesValidees) {
              if (p.estPreuveValide) st = 'border-emerald-500 bg-emerald-500/12 text-[var(--studio-ink)]';
              else if (coche) st = 'border-rose-500 bg-rose-500/12 text-[var(--studio-ink)]';
            }
            return (
              <button
                key={p.id}
                type="button"
                data-testid={`ex3-proof-${p.id}`}
                disabled={preuvesValidees}
                onClick={() => setPreuvesCoches((prev) => ({ ...prev, [p.id]: !prev[p.id] }))}
                className={`flex min-h-[50px] w-full items-start justify-between gap-2.5 rounded-xl border px-3.5 py-2.5 text-right text-xs transition ${st}`}
              >
                <div className="min-w-0 flex-1">
                  <p className="text-[10.5px] font-black text-[var(--studio-emerald)]">{p.source}</p>
                  <p className="mt-0.5 font-bold leading-relaxed">
                    <ScientificText text={p.texte} />
                  </p>
                </div>
                <span className="mt-1 shrink-0 text-xs font-black">
                  {preuvesValidees ? (p.estPreuveValide ? '✓ دليل' : '✕ فخّ') : coche ? '✓' : '○'}
                </span>
              </button>
            );
          })}
        </div>

        {!preuvesValidees ? (
          <button
            type="button"
            data-testid="btn-ex3-validate-proofs"
            onClick={validerPreuves}
            className="studio-cta-primary w-full text-xs sm:text-sm"
          >
            صادق على الفرضية بالأدلّة ←
          </button>
        ) : (
          <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-3 text-xs leading-relaxed text-[var(--studio-ink)]">
            <ScientificText text={profil.verdictValidation} />
          </div>
        )}
      </section>

      {/* الجزء 3: إكمال المخطّط الوظيفي (4 خانات باللمس) */}
      <section data-testid="ex3-synthesis-slots" className="studio-card space-y-3 p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-naskh text-sm font-black text-[var(--studio-ink)] sm:text-base">
            {profil.part3Titre}
          </h3>
          <span className="studio-brass-tag px-2 py-0.5 text-[10px]">الجزء 3</span>
        </div>

        <div className="space-y-3">
          {profil.syntheseSlots.map((slot, sIdx) => {
            const choisi = slotsChoix[sIdx];
            return (
              <div
                key={sIdx}
                className="space-y-2 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/35 p-3"
              >
                <p className="text-xs font-black text-[var(--studio-emerald)]">{slot.slotLabel}</p>
                <div className="grid gap-1.5 sm:grid-cols-3">
                  {slot.choix.map((c, cIdx) => {
                    const sel = choisi === c;
                    const bon = c === slot.bonneReponse;
                    let st = 'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-ink)]';
                    if (choisi) {
                      if (bon) st = 'border-emerald-500 bg-emerald-500/15 text-[var(--studio-ink)]';
                      else if (sel) st = 'border-rose-500/70 bg-rose-500/12 text-[var(--studio-ink)]';
                      else st = 'opacity-55 border-[var(--studio-border)]';
                    }
                    return (
                      <button
                        key={cIdx}
                        type="button"
                        data-testid={`ex3-slot-${sIdx}-opt-${cIdx}`}
                        disabled={Boolean(choisi)}
                        onClick={() => choisirSlot(sIdx, c, slot.bonneReponse, slot.slotLabel, slot.choix)}
                        className={`min-h-[42px] rounded-xl border px-2.5 py-2 text-right text-[11.5px] font-bold leading-snug transition ${st}`}
                      >
                        <ScientificText text={c} />
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {tousSlotsRemplis && (
          <button
            type="button"
            onClick={onPasserPapier}
            className="studio-btn-quiet w-full text-xs font-extrabold"
          >
            اكتمل التركيب — راجع شبكة 0.25 ن الكاملة ←
          </button>
        )}
      </section>
    </div>
  );
}
