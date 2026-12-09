// جلسة الـ 3 دقائق اليومية الموحّدة — بديل ذكي يجمع الفخاخ والأفعال الأدائية وتذكّر وحدتك الحالية
// في 6 بطاقات خاطفة (بلا كتابة) ويغذّي رادار تسرب النقاط مباشرةً.

import { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Flame, RotateCcw, XCircle } from 'lucide-react';
import type { Etat } from '../types';
import { serieFakh } from '../utils/fakh';
import { genererQuestionsSprint } from '../data/methodologie/sprintMethodo';
import { UNITE_PAR_ID } from '../data/programme';
import {
  classerErreurEnBucket,
  enregistrerFuite,
  enregistrerReparationFuite,
  type BucketFuiteId,
} from '../utils/radarFuites';
import { nb } from '../utils/dates';
import { sonApplaudissement, sonFaux, sonJuste } from '../utils/son';
import { BdiLtr } from './BdiLtr';

interface CarteMix3Min {
  id: string;
  categorie: 'فخّ وزاري' | 'ردّة فعل منهجية';
  contexte: string;
  enonce: string;
  options: { id: string; label: string; estCorrect: boolean }[];
  explication: string;
  bucketFuite: BucketFuiteId;
}

interface Props {
  etat: Etat;
  onFermer: () => void;
  onOuvrirFakhComplet: () => void;
  onOuvrirSprintComplet: () => void;
  onOuvrirKouest?: (lessonId: string) => void;
  onSessionTerminee?: () => void;
}

function construireMixQuotidien(etat: Etat, seed: number): CarteMix3Min[] {
  const uniteId = etat.onboarding?.uniteDepart ?? 'u1';
  const uniteTitre = UNITE_PAR_ID[uniteId]?.titre ?? 'الوحدة الأولى';

  // 1) سحب 2 فخاخ من الوحدة الحالية (أو u1 احتياطيًا)
  const fakhUnite = serieFakh(uniteId).length >= 2 ? serieFakh(uniteId) : serieFakh('u1');
  const startFakh = seed % Math.max(1, fakhUnite.length);
  const fakhChoisis = [
    fakhUnite[startFakh % fakhUnite.length],
    fakhUnite[(startFakh + 1) % fakhUnite.length],
  ].filter(Boolean);

  const cartesFakh: CarteMix3Min[] = fakhChoisis.map((p, idx) => ({
    id: `mix-fakh-${idx}-${p.cle}`,
    categorie: 'فخّ وزاري',
    contexte: `${uniteTitre} · تلميذ أجاب على: ${p.question || p.lecon}`,
    enonce: `«${p.enonce}» — فخّ أم صحيح؟`,
    options: [
      { id: 'piege', label: 'فخّ يضيّع العلامة', estCorrect: !p.vrai },
      { id: 'vrai', label: 'صحيح علميًا', estCorrect: p.vrai },
    ],
    explication: p.explication,
    bucketFuite: classerErreurEnBucket(p.lecon, p.enonce),
  }));

  // 2) سحب 4 أسئلة ردود فعل منهجية من مولّد السبرينت (أفعال حربائية، تحليل≠تفسير، استنتاج، مصطلح وزاري)
  const sprintQs = genererQuestionsSprint(seed).slice(0, 4);
  const cartesMethodo: CarteMix3Min[] = sprintQs.map((q) => ({
    id: `mix-meth-${q.id}`,
    categorie: 'ردّة فعل منهجية',
    contexte: q.contexte,
    enonce: q.enonce,
    options: q.options,
    explication: q.reglePapier,
    bucketFuite:
      q.outilCible === 'taches'
        ? 'verbes_action'
        : q.outilCible === 'conclusions'
          ? 'analyse_vs_interpretation'
          : q.outilCible === 'traducteur'
            ? 'formulation_non_scientifique'
            : 'lacunes_texte_scientifique',
  }));

  // مزج متوازن: منهجية ← فخّ ← منهجية ← منهجية ← فخّ ← منهجية
  const mix: CarteMix3Min[] = [];
  if (cartesMethodo[0]) mix.push(cartesMethodo[0]);
  if (cartesFakh[0]) mix.push(cartesFakh[0]);
  if (cartesMethodo[1]) mix.push(cartesMethodo[1]);
  if (cartesMethodo[2]) mix.push(cartesMethodo[2]);
  if (cartesFakh[1]) mix.push(cartesFakh[1]);
  if (cartesMethodo[3]) mix.push(cartesMethodo[3]);

  return mix;
}

export default function Session3MinMix({
  etat,
  onFermer,
  onOuvrirFakhComplet,
  onOuvrirSprintComplet,
  onSessionTerminee,
}: Props) {
  const [seed, setSeed] = useState<number>(() => Math.floor(Date.now() / 1000));
  const cartes = useMemo(() => construireMixQuotidien(etat, seed), [etat, seed]);
  const [index, setIndex] = useState<number>(0);
  const [choix, setChoix] = useState<string | null>(null);
  const [justes, setJustes] = useState<number>(0);
  const [termine, setTermine] = useState<boolean>(false);

  const carte = cartes[index];

  function repondre(optionId: string) {
    if (choix !== null || !carte) return;
    setChoix(optionId);
    const opt = carte.options.find((o) => o.id === optionId);
    if (opt?.estCorrect) {
      sonJuste();
      setJustes((j) => j + 1);
      enregistrerReparationFuite(carte.bucketFuite);
    } else {
      sonFaux();
      enregistrerFuite(carte.bucketFuite, 'session_3min_mix', carte.enonce.slice(0, 80));
    }
  }

  function suivant() {
    if (index + 1 < cartes.length) {
      setIndex((i) => i + 1);
      setChoix(null);
      return;
    }
    sonApplaudissement();
    setTermine(true);
    onSessionTerminee?.();
  }

  function nouvelleSession() {
    setSeed((s) => s + 17);
    setIndex(0);
    setChoix(null);
    setJustes(0);
    setTermine(false);
  }

  const optChoisie = carte?.options.find((o) => o.id === choix);
  const estJuste = Boolean(optChoisie?.estCorrect);

  return (
    <div dir="rtl" className="min-h-dvh bg-bg pb-24 text-ink" data-testid="session-3min-mix">
      <header className="sticky top-0 z-20 border-b border-line bg-paper/95 backdrop-blur">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-2 px-4 py-2.5">
          <button
            type="button"
            onClick={onFermer}
            data-testid="btn-retour-session3min"
            className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-line bg-bg px-2.5 text-xs font-extrabold text-ink-soft hover:border-forest hover:text-forest"
          >
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
            <span>رجوع</span>
          </button>
          <p className="font-naskh inline-flex items-center gap-1.5 text-sm font-black text-ink sm:text-base">
            <Flame className="h-4 w-4 text-honey-ink" aria-hidden="true" />
            <span>جلسة 3 دقائق يومية</span>
          </p>
          <span className="tnum text-xs font-extrabold text-forest">
            <BdiLtr>
              {nb(Math.min(index + 1, cartes.length))} / {nb(cartes.length)}
            </BdiLtr>
          </span>
        </div>
        <div className="h-1 w-full bg-line/60" aria-hidden="true">
          <div
            className="h-full bg-forest transition-all duration-300"
            style={{
              width: `${termine ? 100 : Math.round(((index + (choix ? 1 : 0)) / Math.max(1, cartes.length)) * 100)}%`,
            }}
          />
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 pt-5">
        {termine ? (
          <section className="carte space-y-4 p-5 text-center" data-testid="session-3min-bilan">
            <p className="oeil">انتهت جلسة الـ 3 دقائق</p>
            <h1 className="font-naskh text-2xl font-black text-ink">
              أصبتَ في{' '}
              <span className="text-forest">
                <BdiLtr>
                  {nb(justes)} / {nb(cartes.length)}
                </BdiLtr>
              </span>{' '}
              ردّات فعل
            </h1>
            <p className="text-xs leading-relaxed text-ink-soft sm:text-sm">
              {justes === cartes.length
                ? 'إتقان كامل! ردود فعلك المنهجية والعلمية حاضرة، وتمّ تحديث رادار نقاطك تلقائيًا.'
                : 'ممتاز! كل هفوة سجّلناها في «رادار تسرب النقاط» لتصلحها في 3 دقائق بلا ضياع وقت.'}
            </p>

            <div className="grid gap-2 pt-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={nouvelleSession}
                className="btn btn-primary min-h-[44px] gap-1.5 text-xs font-extrabold"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>جولة 3 د جديدة</span>
              </button>
              <button
                type="button"
                onClick={onFermer}
                className="btn btn-secondary min-h-[44px] text-xs font-extrabold"
              >
                رجوع إلى الباك والمنهجية
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 border-t border-line pt-3 text-xs font-bold text-mute">
              <button
                type="button"
                onClick={onOuvrirFakhComplet}
                className="text-forest hover:underline"
              >
                صيّاد الفخاخ الكامل ←
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={onOuvrirSprintComplet}
                className="text-forest hover:underline"
              >
                سبرينت 3 د بالوحدات ←
              </button>
            </div>
          </section>
        ) : carte ? (
          <article className="carte space-y-4 p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-extrabold text-forest">{carte.categorie}</span>
              <span className="text-[11px] font-bold text-mute">بلا كتابة · نقرة واحدة</span>
            </div>

            <p className="rounded-xl border border-line bg-bg px-3 py-2 text-xs leading-relaxed text-ink-soft">
              {carte.contexte}
            </p>

            <h2 className="font-naskh text-base font-black leading-relaxed text-ink sm:text-lg">
              {carte.enonce}
            </h2>

            <div className="grid gap-2">
              {carte.options.map((opt) => {
                const selectionnee = choix === opt.id;
                const revele = choix !== null;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={revele}
                    data-testid={`mix-opt-${opt.id}`}
                    onClick={() => repondre(opt.id)}
                    className={`min-h-[48px] rounded-xl border p-3 text-right text-xs font-bold leading-relaxed transition sm:text-sm ${
                      revele
                        ? opt.estCorrect
                          ? 'border-forest bg-sage-soft/55 text-ink'
                          : selectionnee
                            ? 'border-clay bg-clay/10 text-ink'
                            : 'border-line bg-paper text-mute opacity-70'
                        : 'border-line bg-paper text-ink hover:border-forest hover:bg-sage-soft/20'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            {choix !== null && (
              <div
                role="status"
                data-testid="mix-feedback"
                className={`rounded-2xl border p-3.5 text-xs leading-relaxed ${
                  estJuste
                    ? 'border-forest/45 bg-sage-soft/45 text-ink'
                    : 'border-clay/45 bg-clay/10 text-ink'
                }`}
              >
                <p
                  className={`inline-flex items-center gap-1.5 font-black ${
                    estJuste ? 'text-forest' : 'text-clay'
                  }`}
                >
                  {estJuste ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  )}
                  <span>
                    {estJuste
                      ? 'ردّة فعل 20/20!'
                      : 'فخّ مصطاد — سُجّل في رادار نقاطك لتفاديه يوم الباك'}
                  </span>
                </p>
                <p className="mt-1.5 font-semibold text-ink-soft">{carte.explication}</p>

                <button
                  type="button"
                  data-testid="btn-mix-suivant"
                  onClick={suivant}
                  className="btn btn-primary mt-3 min-h-[44px] w-full text-xs font-extrabold"
                >
                  {index + 1 < cartes.length ? 'السؤال التالي ←' : 'شاهد حصيلة الجلسة ←'}
                </button>
              </div>
            )}
          </article>
        ) : null}
      </main>
    </div>
  );
}
