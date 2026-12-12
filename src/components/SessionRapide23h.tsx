// طقس 23:00 السريع (عيّان · 3 د) داخل <FocusShell>:
// - صفر شاشة إعداد، صفر كتابة، صفر شريط تنقّل
// - المرحلة 1: 3 بطاقات سريعة «صحّ / فخّ» من وحدة الليسي الحالية
// - المرحلة 2: بطاقة واحدة لترتيب آلية علمية باللمس
// - المرحلة 3: شاشة ختام ليلية هادئة «خلاصة الليلة · طفي تليفونك وارقد مرتاح»

import { useMemo, useState } from 'react';
import { Flame, Sparkles, Compass } from 'lucide-react';
import { calculerProgressionRang } from '../data/progressAssets';
import { ICONES_STUDIO } from '../data/studioAssets';
import type { Etat } from '../types';
import { construireArbreAnalyse } from '../utils/arbreAnalyse';
import { aujourdhui, nb } from '../utils/dates';
import {
  chargerErrorLog,
  enregistrerErreurBoucle,
  erreursActives,
  marquerReussiteErreur,
} from '../utils/errorLog';
import { evaluerJugementFakh } from '../utils/fakh';
import { construireRituel23h, evaluerSequence23h } from '../utils/session23h';
import { sonFaux, sonJuste } from '../utils/son';
import { statsActuelles } from '../utils/stats';
import { joursConsecutifsAvecBouclier, VALEURS, xpDe } from '../utils/xp';
import { BdiLtr } from './BdiLtr';
import FocusShell from './FocusShell';

interface Props {
  uniteId: string;
  etat?: Etat;
  onJugementPiege?: (cle: string) => void;
  onTerminer: (resultat: { uniteId: string; piegesJustes: number; sequenceReussie: boolean }) => void;
  onQuitter: () => void;
}

type Etape = 'pieges' | 'sequence' | 'cloture';

export default function SessionRapide23h({
  uniteId,
  etat,
  onJugementPiege,
  onTerminer,
  onQuitter,
}: Props) {
  const rituel = useMemo(() => {
    const base = construireRituel23h(uniteId);
    const actives = erreursActives(chargerErrorLog()).slice(0, 2);
    if (actives.length === 0) return { ...base, cartes: base.pieges.map((p) => ({ ...p, errorLogId: null as string | null })) };

    const cartesErreurs = actives.map((err) => ({
      cle: `errlog-${err.id}`,
      errorLogId: err.id,
      question: `من سجلّ أخطائك (${err.titre})`,
      enonce: err.detail,
      vrai: false,
      explication: err.piege,
      lecon: 'مراجعة متباعدة · سجل الأخطاء',
    }));
    const complement = base.pieges
      .slice(0, Math.max(1, 3 - cartesErreurs.length))
      .map((p) => ({ ...p, errorLogId: null as string | null }));
    return {
      ...base,
      cartes: [...cartesErreurs, ...complement].slice(0, 3),
    };
  }, [uniteId]);

  const [etape, setEtape] = useState<Etape>('pieges');
  const [idxPiege, setIdxPiege] = useState(0);
  const [jugement, setJugement] = useState<boolean | null>(null);
  const [piegesJustes, setPiegesJustes] = useState(0);
  const [piegesEnregistres, setPiegesEnregistres] = useState(0);

  const [selectionOrdre, setSelectionOrdre] = useState<number[]>([]);
  const [verifieSeq, setVerifieSeq] = useState<'idle' | 'ok' | 'erreur'>('idle');
  const [sequenceReussie, setSequenceReussie] = useState(false);

  const recompenseNuit = useMemo(() => {
    const xpGagne = rituel.cartes.length * VALEURS.fakh + VALEURS.fakhSerie;
    const auj = aujourdhui();
    if (!etat) {
      const prog = calculerProgressionRang(1, xpGagne);
      return {
        xpGagne,
        streak: 1,
        rangSuivantNom: prog.rangSuivant?.nomAr ?? null,
        activitesRestantes: prog.activitesRestantes,
      };
    }
    const journalApres = etat.journal.includes(auj) ? etat.journal : [...etat.journal, auj];
    const etatSimule: Etat = {
      ...etat,
      journal: journalApres,
      fakhSeries: {
        ...(etat.fakhSeries ?? {}),
        [`23h:${auj}:${uniteId}`]: true,
      },
    };
    const streak = Math.max(
      1,
      joursConsecutifsAvecBouclier(journalApres, etat.rythmeBienveillant?.joursRepos, auj),
    );
    const arbreApres = construireArbreAnalyse(etatSimule, statsActuelles());
    const prog = calculerProgressionRang(arbreApres.racine.activitesTotal, xpDe(etatSimule));
    return {
      xpGagne,
      streak,
      rangSuivantNom: prog.rangSuivant?.nomAr ?? null,
      activitesRestantes: prog.activitesRestantes,
    };
  }, [etat, rituel.cartes.length, uniteId]);

  const piegeCourant = rituel.cartes[idxPiege];
  const verdict =
    jugement !== null && piegeCourant
      ? evaluerJugementFakh(jugement, piegeCourant.vrai)
      : null;

  const numeroEtape =
    etape === 'pieges' ? idxPiege + 1 : etape === 'sequence' ? 4 : 4;

  function jugerPiege(ditVrai: boolean): void {
    if (jugement !== null || !piegeCourant) return;
    setJugement(ditVrai);
    const v = evaluerJugementFakh(ditVrai, piegeCourant.vrai);
    if (v.bon) {
      setPiegesJustes((c) => c + 1);
      sonJuste();
      if (piegeCourant.errorLogId) {
        marquerReussiteErreur(piegeCourant.errorLogId, { immediat: false });
      }
    } else {
      sonFaux();
      if (!piegeCourant.errorLogId) {
        enregistrerErreurBoucle({
          id: `23h:${uniteId}:${piegeCourant.cle}`,
          uniteId,
          competence: 'consigne',
          sourceType: 'unite',
          sourceId: piegeCourant.cle,
          titre: `فخّ الليلة · ${rituel.uniteTitre}`,
          detail: piegeCourant.enonce,
          piege: piegeCourant.explication,
        });
        setPiegesEnregistres((c) => c + 1);
      }
    }
    onJugementPiege?.(piegeCourant.cle);
  }

  function suivantPiege(): void {
    if (idxPiege + 1 < rituel.cartes.length) {
      setIdxPiege((i) => i + 1);
      setJugement(null);
    } else {
      setEtape('sequence');
    }
  }

  function basculerEtapeSequence(indexReel: number): void {
    if (verifieSeq === 'ok') return;
    setVerifieSeq('idle');
    setSelectionOrdre((prev) => {
      if (prev.includes(indexReel)) {
        return prev.filter((item) => item !== indexReel);
      }
      if (prev.length >= rituel.sequence.etapes.length) return prev;
      return [...prev, indexReel];
    });
  }

  function verifierSequence(): void {
    const ok = evaluerSequence23h(selectionOrdre, rituel.sequence.etapes.length);
    if (ok) {
      setVerifieSeq('ok');
      setSequenceReussie(true);
      sonJuste();
    } else {
      setVerifieSeq('erreur');
      sonFaux();
    }
  }

  function voirSolutionEtClore(): void {
    setSelectionOrdre([0, 1, 2, 3]);
    setVerifieSeq('ok');
    setEtape('cloture');
  }

  function terminerEtFermer(): void {
    onTerminer({
      uniteId: rituel.uniteId,
      piegesJustes,
      sequenceReussie,
    });
  }

  return (
    <FocusShell
      testId="session-23h-shell"
      titre={`طقس 5 د الليلي · ${rituel.uniteTitre}`}
      progression={
        etape === 'cloture'
          ? { actuel: 4, total: 4, pct: 100 }
          : { actuel: numeroEtape, total: 4 }
      }
      onQuitter={onQuitter}
      labelQuitter="إغلاق طقس 5 دقائق"
      maxWidthClass="max-w-xl"
      footerAction={
        etape === 'pieges' && verdict ? (
          <button
            type="button"
            data-testid="session-23h-next"
            onClick={suivantPiege}
            className="studio-cta-primary w-full text-sm"
          >
            <span>
              {idxPiege + 1 < rituel.cartes.length
                ? 'البطاقة التالية'
                : 'الخطوة الأخيرة: ترتيب الآلية'}
            </span>
            <span aria-hidden="true">←</span>
          </button>
        ) : etape === 'sequence' && verifieSeq === 'ok' ? (
          <button
            type="button"
            data-testid="session-23h-to-close"
            onClick={() => setEtape('cloture')}
            className="studio-cta-primary w-full text-sm"
          >
            <span>إنهاء طقس الليلة</span>
            <span aria-hidden="true">←</span>
          </button>
        ) : etape === 'sequence' && selectionOrdre.length === rituel.sequence.etapes.length ? (
          <div className="flex gap-2">
            <button
              type="button"
              data-testid="session-23h-verify-seq"
              onClick={verifierSequence}
              className="studio-cta-primary flex-1 text-sm"
            >
              تحقّق من الترتيب
            </button>
            {verifieSeq === 'erreur' && (
              <button
                type="button"
                data-testid="session-23h-skip-seq"
                onClick={voirSolutionEtClore}
                className="studio-btn-quiet px-4 text-xs font-extrabold"
              >
                اعرض الصحيح
              </button>
            )}
          </div>
        ) : etape === 'cloture' ? (
          <button
            type="button"
            data-testid="session-23h-finish"
            onClick={terminerEtFermer}
            className="studio-cta-primary w-full text-sm"
          >
            أغلق وارتاح
          </button>
        ) : undefined
      }
    >
      {/* المرحلة 1: 3 بطاقات سريعة «صحّ / فخّ» */}
      {etape === 'pieges' && piegeCourant && (
        <div className="space-y-4 py-2" data-testid="session-23h-phase-pieges">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-extrabold text-[var(--studio-emerald)]">
              فخاخ البكالوريا · باللمس فقط
            </span>
            <span className="tnum rounded-lg border border-[var(--studio-border)] bg-[var(--studio-surface)] px-2.5 py-1 font-bold text-[var(--studio-ink-muted)]">
              البطاقة <BdiLtr>{nb(idxPiege + 1)}/3</BdiLtr>
            </span>
          </div>

          <article className="studio-card p-5 sm:p-6">
            {piegeCourant.question && (
              <p className="mb-2 text-xs font-bold leading-relaxed text-[var(--studio-ink-muted)]">
                {piegeCourant.question}
              </p>
            )}
            <p
              data-testid="session-23h-statement"
              className="font-naskh text-lg font-black leading-relaxed text-[var(--studio-ink)] sm:text-xl"
            >
              «{piegeCourant.enonce}»
            </p>
            <p className="mt-3 text-[11px] font-semibold text-[var(--studio-ink-muted)]">
              الدرس: {piegeCourant.lecon}
            </p>
          </article>

          {/* زرا اللمس الكبيران: صحّ / فخّ */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              data-testid="session-23h-btn-vrai"
              disabled={jugement !== null}
              onClick={() => jugerPiege(true)}
              className={`min-h-[56px] rounded-2xl border px-4 text-base font-black transition active:scale-[0.98] ${
                jugement === true
                  ? verdict?.bon
                    ? 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                    : 'border-rose-500/60 bg-rose-500/12 text-rose-700 dark:text-rose-300'
                  : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)] text-[var(--studio-ink)] hover:border-emerald-500/60 disabled:opacity-55'
              }`}
            >
              صحّ ✓
            </button>
            <button
              type="button"
              data-testid="session-23h-btn-fakh"
              disabled={jugement !== null}
              onClick={() => jugerPiege(false)}
              className={`min-h-[56px] rounded-2xl border px-4 text-base font-black transition active:scale-[0.98] ${
                jugement === false
                  ? verdict?.bon
                    ? 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                    : 'border-rose-500/60 bg-rose-500/12 text-rose-700 dark:text-rose-300'
                  : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)] text-[var(--studio-ink)] hover:border-amber-500/60 disabled:opacity-55'
              }`}
            >
              فخّ ✕
            </button>
          </div>

          {verdict && (
            <div
              role="status"
              data-testid="session-23h-feedback"
              className={`rounded-2xl border p-4 text-sm leading-relaxed ${
                verdict.bon
                  ? 'border-emerald-500/35 bg-emerald-500/10 text-[var(--studio-ink)]'
                  : 'border-amber-500/40 bg-amber-500/10 text-[var(--studio-ink)]'
              }`}
            >
              <p className="font-black">
                {verdict.bon ? 'إجابة دقيقة.' : verdict.resumeVerite}
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--studio-ink-muted)]">
                {piegeCourant.explication}
              </p>
            </div>
          )}
        </div>
      )}

      {/* المرحلة 2: بطاقة ترتيب الآلية العلمية باللمس فقط */}
      {etape === 'sequence' && (
        <div className="space-y-4 py-2" data-testid="session-23h-phase-sequence">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-extrabold text-[var(--studio-emerald)]">
                الخطوة الأخيرة · ترتيب باللمس (بلا كتابة)
              </p>
              <h2 className="font-naskh mt-1 text-lg font-black text-[var(--studio-ink)]">
                {rituel.sequence.titre}
              </h2>
            </div>
            {selectionOrdre.length > 0 && verifieSeq !== 'ok' && (
              <button
                type="button"
                onClick={() => {
                  setSelectionOrdre([]);
                  setVerifieSeq('idle');
                }}
                className="studio-btn-quiet shrink-0 px-3 py-1.5 text-xs font-bold"
              >
                إعادة
              </button>
            )}
          </div>

          {/* السلسلة المختارة حاليًا */}
          <div className="studio-card space-y-2 p-4">
            <p className="text-[11px] font-bold text-[var(--studio-ink-muted)]">
              المس البطاقات أدناه من المرحلة 1 إلى 4:
            </p>
            {rituel.sequence.etapes.map((_, slotIdx) => {
              const indexChoisi = selectionOrdre[slotIdx];
              const rempli = indexChoisi !== undefined;
              const estBienPlace = verifieSeq !== 'idle' && indexChoisi === slotIdx;
              const estMalPlace = verifieSeq === 'erreur' && rempli && indexChoisi !== slotIdx;
              return (
                <button
                  key={slotIdx}
                  type="button"
                  disabled={!rempli || verifieSeq === 'ok'}
                  onClick={() => rempli && basculerEtapeSequence(indexChoisi)}
                  className={`flex w-full items-center gap-3 rounded-xl border px-3.5 py-2.5 text-right text-xs font-bold transition ${
                    estBienPlace
                      ? 'border-emerald-500/60 bg-emerald-500/12 text-[var(--studio-ink)]'
                      : estMalPlace
                        ? 'border-rose-500/60 bg-rose-500/12 text-[var(--studio-ink)]'
                        : rempli
                          ? 'border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)] text-[var(--studio-ink)]'
                          : 'border-dashed border-[var(--studio-border)] bg-transparent text-[var(--studio-ink-muted)]'
                  }`}
                >
                  <span className="tnum grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-[var(--studio-emerald-soft)] text-[11px] font-black text-[var(--studio-emerald)]">
                    {nb(slotIdx + 1)}
                  </span>
                  <span className="min-w-0 flex-1 leading-relaxed">
                    {rempli ? rituel.sequence.etapes[indexChoisi] : 'اختر المرحلة الموافقة من الأسفل…'}
                  </span>
                </button>
              );
            })}
          </div>

          {/* البطاقات المبعثرة للاختيار باللمس */}
          {verifieSeq !== 'ok' && (
            <div className="space-y-2" data-testid="session-23h-sequence-bank">
              {rituel.ordreMelange.map((indexReel) => {
                const dejaPris = selectionOrdre.includes(indexReel);
                return (
                  <button
                    key={indexReel}
                    type="button"
                    data-testid={`session-23h-chip-${indexReel}`}
                    disabled={dejaPris}
                    onClick={() => basculerEtapeSequence(indexReel)}
                    className={`w-full rounded-2xl border px-4 py-3 text-right text-xs font-extrabold leading-relaxed transition active:scale-[0.98] sm:text-[13px] ${
                      dejaPris
                        ? 'border-[var(--studio-border)] bg-[var(--studio-surface-muted)]/40 text-[var(--studio-ink-muted)] line-through opacity-45'
                        : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)] text-[var(--studio-ink)] hover:border-emerald-500/60'
                    }`}
                  >
                    {rituel.sequence.etapes[indexReel]}
                  </button>
                );
              })}
            </div>
          )}

          {verifieSeq === 'erreur' && (
            <p
              role="status"
              className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-3.5 py-2.5 text-xs font-bold text-[var(--studio-ink)]"
            >
              ترتيب المراحل غير دقيق بعد — المس أي خطوة ملوّنة بالأحمر لإزالتها وأعد الترتيب.
            </p>
          )}
          {verifieSeq === 'ok' && (
            <p
              role="status"
              data-testid="session-23h-seq-success"
              className="rounded-xl border border-emerald-500/40 bg-emerald-500/12 px-3.5 py-2.5 text-xs font-extrabold text-emerald-700 dark:text-emerald-300"
            >
              تسلسل علمي سليم 100% — هذه الآلية راسخة الآن.
            </p>
          )}
        </div>
      )}

      {/* المرحلة 3: شاشة الختام الليلية الهادئة */}
      {etape === 'cloture' && (
        <section
          data-testid="session-23h-cloture"
          aria-label="خلاصة الليلة"
          className="studio-hero space-y-5 p-6 text-center sm:p-7"
        >
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl border border-emerald-300/20 bg-white/[0.06] p-3">
            <img
              src={ICONES_STUDIO.timer}
              alt=""
              aria-hidden="true"
              width={44}
              height={44}
              className="h-full w-full object-contain"
            />
          </div>

          <div className="space-y-2">
            <span className="studio-brass-tag inline-block px-3 py-0.5 text-[11px]">
              خلاصة الليلة
            </span>
            <h1 className="font-naskh text-2xl font-black leading-snug text-[#F3F6F4]">
              طفي تليفونك وارقد مرتاح
            </h1>
            <p className="mx-auto max-w-md text-xs leading-relaxed text-[#9BB3A8] sm:text-sm">
              راجعتَ <BdiLtr>{nb(piegesJustes)}/3</BdiLtr> فخاخ ورتّبت آلية «{rituel.uniteTitre}» —
              المخّ يثبّت المعلومات الآن أثناء النوم، كفّيت ووفّيت لليلة.
            </p>
          </div>

          {/* شريط المكافأة الليلي في صف واحد: XP + السلسلة + الرتبة القادمة */}
          <div
            data-testid="session-23h-reward-bar"
            className="flex flex-wrap items-center justify-center gap-1.5 rounded-2xl border border-emerald-300/20 bg-white/[0.06] px-3 py-2.5 text-[11px] font-extrabold text-[#F3F6F4]"
          >
            <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/20 px-2 py-1 text-emerald-200">
              <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <BdiLtr>+{nb(recompenseNuit.xpGagne)} XP</BdiLtr>
            </span>
            <span className="inline-flex items-center gap-1 rounded-lg bg-amber-400/20 px-2 py-1 text-amber-200">
              <Flame className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>سلسلة {nb(recompenseNuit.streak)} يوم</span>
            </span>
            <span className="inline-flex items-center gap-1 rounded-lg bg-white/[0.08] px-2 py-1 text-[#D8E7E0]">
              <Compass className="h-3.5 w-3.5 shrink-0 text-emerald-300" aria-hidden="true" />
              <span>
                {recompenseNuit.rangSuivantNom
                  ? `باقي ${nb(recompenseNuit.activitesRestantes)} أنشطة لرتبة «${recompenseNuit.rangSuivantNom}»`
                  : 'رتبة بطل 20/20'}
              </span>
            </span>
          </div>

          {piegesEnregistres > 0 && (
            <p
              data-testid="session-23h-saved-traps-note"
              className="rounded-xl border border-amber-300/25 bg-amber-400/10 px-3 py-2 text-[11.5px] font-bold text-amber-100"
            >
              تمّ حفظ{' '}
              {piegesEnregistres === 1
                ? 'فخّ واحد'
                : piegesEnregistres === 2
                  ? 'فخّين'
                  : `${nb(piegesEnregistres)} فخاخ`}{' '}
              في سجلّ الأخطاء لمراجعتها تلقائيًا في جلستك القادمة.
            </p>
          )}

          <ol className="space-y-2 rounded-2xl border border-emerald-200/12 bg-white/[0.04] p-4 text-right">
            {rituel.sequence.etapes.map((texte, i) => (
              <li key={i} className="flex items-start gap-2.5 text-xs leading-relaxed text-[#E4EFEA]">
                <span className="tnum mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md bg-emerald-500/20 text-[10px] font-black text-emerald-300">
                  {nb(i + 1)}
                </span>
                <span>{texte}</span>
              </li>
            ))}
          </ol>
        </section>
      )}
    </FocusShell>
  );
}
