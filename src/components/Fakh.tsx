// صيّاد الفخاخ — «فخّ ولا صحيح؟» (قانون صفر شاشات تمهيدية + وضع التركيز الكامل FocusShell)
// ينطلق مباشرة في السؤال 1 لوحدة التلميذ الحالية مع مبدّل الوحدة في شريط الأعلى.

import { useEffect, useMemo, useState } from 'react';
import { ChevronDown, Lock, X } from 'lucide-react';
import type { Etat } from '../types';
import { UNITE_PAR_ID, UNITES } from '../data/programme';
import { nb } from '../utils/dates';
import {
  abonnerPassBac,
  demanderPassBac,
  estPassBacActif,
  peutOuvrirPiegesUnite,
} from '../utils/passBac';
import {
  avancementSerie,
  evaluerJugementFakh,
  formaterCompteurFakh,
  serieFakh,
  type Piege,
} from '../utils/fakh';
import { sonApplaudissement, sonFaux, sonJuste } from '../utils/son';
import {
  classerErreurEnBucket,
  enregistrerFuite,
  enregistrerReparationFuite,
} from '../utils/radarFuites';
import { IcoVerifie } from './Icones';
import BoutonPartagerCarte from './BoutonPartagerCarte';
import FocusShell from './FocusShell';
import { BdiLtr } from './BdiLtr';

interface Props {
  etat: Etat;
  /** Unité proposée d'emblée (celle du lycée ou u1 si gratuit). */
  uniteInitiale?: string;
  onJugement: (cle: string) => void;
  onSerieFinie: (uniteId: string) => void;
  onFermer: () => void;
}

type Phase = 'jeu' | 'bilan';

export default function Fakh({ etat, uniteInitiale, onJugement, onSerieFinie, onFermer }: Props) {
  const [passActif, setPassActif] = useState<boolean>(() => estPassBacActif());
  useEffect(() => abonnerPassBac((e) => setPassActif(e.actif)), []);

  const jouables = useMemo(() => UNITES.filter((u) => serieFakh(u.id).length > 0), []);
  const [uniteId, setUniteId] = useState<string>(() => {
    const actifInit = estPassBacActif();
    const pref = uniteInitiale ?? etat.onboarding?.uniteDepart ?? 'u1';
    if (serieFakh(pref).length > 0 && peutOuvrirPiegesUnite(pref, actifInit)) {
      return pref;
    }
    return 'u1';
  });

  const [phase, setPhase] = useState<Phase>('jeu');
  const [index, setIndex] = useState(0);
  const [reponse, setReponse] = useState<boolean | null>(null);
  const [justes, setJustes] = useState(0);
  const [selecteurOuvert, setSelecteurOuvert] = useState(false);
  const [indiceOuvert, setIndiceOuvert] = useState(false);

  const serie = useMemo(() => serieFakh(uniteId), [uniteId]);
  const unite = UNITE_PAR_ID[uniteId] ?? jouables[0];

  const demarrer = (id: string) => {
    if (!peutOuvrirPiegesUnite(id, passActif)) {
      setSelecteurOuvert(false);
      demanderPassBac('pieges_88');
      return;
    }
    setUniteId(id);
    setIndex(0);
    setJustes(0);
    setReponse(null);
    setIndiceOuvert(false);
    setSelecteurOuvert(false);
    setPhase('jeu');
  };

  const juger = (ditVrai: boolean) => {
    if (reponse !== null) return;
    const p = serie[index];
    const verdict = evaluerJugementFakh(ditVrai, p.vrai);
    setReponse(ditVrai);
    setIndiceOuvert(false);
    const bucket = classerErreurEnBucket(p.lecon, p.enonce);
    if (verdict.bon) {
      sonJuste();
      setJustes((j) => j + 1);
      onJugement(p.cle);
      enregistrerReparationFuite(bucket);
    } else {
      sonFaux();
      enregistrerFuite(bucket, 'fakh', p.enonce.slice(0, 80));
    }
  };

  const suivant = () => {
    if (index + 1 < serie.length) {
      setIndex(index + 1);
      setReponse(null);
      setIndiceOuvert(false);
      return;
    }
    sonApplaudissement();
    onSerieFinie(uniteId);
    setPhase('bilan');
  };

  const boutonUnite = (
    <button
      type="button"
      data-testid="fakh-unit-picker-btn"
      onClick={() => setSelecteurOuvert(true)}
      className="inline-flex h-8 items-center gap-1 rounded-lg border border-line bg-bg px-2.5 text-[11px] font-extrabold text-ink transition hover:border-forest"
    >
      <span>الوحدة {nb(unite?.numero ?? 1)}</span>
      <ChevronDown className="h-3.5 w-3.5 text-forest" aria-hidden="true" />
    </button>
  );

  const feuilleUnites = selecteurOuvert && (
    <div
      className="fixed inset-0 z-[95] flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="تغيير وحدة صيّاد الفخاخ"
      onClick={(e) => {
        if (e.target === e.currentTarget) setSelecteurOuvert(false);
      }}
    >
      <div
        dir="rtl"
        className="max-h-[82dvh] w-full max-w-md overflow-y-auto rounded-t-3xl border border-line bg-paper p-4 shadow-2xl sm:rounded-3xl"
      >
        <div className="flex items-center justify-between border-b border-line pb-3">
          <h2 className="font-naskh text-base font-black text-ink">اختر الوحدة</h2>
          <button
            type="button"
            onClick={() => setSelecteurOuvert(false)}
            aria-label="إغلاق"
            className="grid h-9 w-9 place-items-center rounded-xl bg-bg text-ink-soft"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-3 divide-y divide-line overflow-hidden rounded-2xl border border-line">
          {jouables.map((u) => {
            const av = avancementSerie(etat, u.id);
            const verrouillee = !peutOuvrirPiegesUnite(u.id, passActif);
            const active = u.id === uniteId;
            return (
              <button
                key={u.id}
                type="button"
                data-testid={`fakh-start-${u.id}`}
                onClick={() => demarrer(u.id)}
                className={`flex min-h-[52px] w-full items-center justify-between gap-3 px-3.5 py-2.5 text-right transition hover:bg-bg/70 ${
                  active ? 'bg-sage-soft/35' : 'bg-paper'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-extrabold text-ink">
                    الوحدة {nb(u.numero)} · {u.titre}
                  </p>
                  <p className="text-[11px] font-semibold text-mute">
                    {formaterCompteurFakh(av.trouves, av.total)}
                  </p>
                </div>
                {verrouillee ? (
                  <Lock className="h-4 w-4 shrink-0 text-honey-ink" aria-hidden="true" />
                ) : active ? (
                  <span className="text-xs font-black text-forest">✓</span>
                ) : null}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  // ── bilan ──
  if (phase === 'bilan' || !unite || serie.length === 0) {
    const total = serie.length;
    const xp = justes * 2;
    return (
      <>
        <FocusShell
          titre="حصيلة صيّاد الفخاخ"
          onQuitter={onFermer}
          actionGauche={boutonUnite}
          testId="fakh-bilan"
        >
          <section className="carte space-y-3 p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold text-forest">
                الوحدة {nb(unite?.numero ?? 1)} · {unite?.titre}
              </span>
              <BdiLtr className="tnum text-lg font-black text-ink">
                {nb(justes)} / {nb(total)}
              </BdiLtr>
            </div>
            <p className="text-xs font-semibold text-ink-soft">
              <BdiLtr>+{nb(xp + 4)} XP</BdiLtr> من هذه السلسلة.
            </p>
            <p className="inline-flex items-center gap-1.5 text-xs font-extrabold text-forest">
              <span className="block h-3.5 w-3.5">
                <IcoVerifie />
              </span>
              <span>{justes === total ? 'سلسلة كاملة بلا غلطة' : 'أكملت السلسلة بنجاح'}</span>
            </p>
          </section>

          <div className="mt-4 flex flex-col gap-2">
            <BoutonPartagerCarte
              donnees={{
                badgeAr: 'صيّاد الفخاخ · باك علوم تجريبية',
                titreAr: unite ? `الوحدة ${nb(unite.numero)} · ${unite.titre}` : 'صيّاد الفخاخ',
                scorePrincipal: `${nb(justes)} / ${nb(total)}`,
                sousTitreAr:
                  justes === total
                    ? 'صِدتُ كلّ الفخاخ بلا غلطة!'
                    : `أصبتُ في ${formaterCompteurFakh(justes, total)}`,
                detailsAr: [`+${nb(xp + 4)} XP · تدريب ضدّ الفخاخ الرسمية`],
                accent: justes === total ? 'honey' : 'forest',
              }}
              nomFichier={`bousala-fakh-${unite?.id ?? 'unite'}.png`}
              label="شارك النتيجة (PNG)"
            />
            <button
              type="button"
              className="btn btn-primary min-h-[46px] w-full text-sm font-extrabold"
              onClick={() => demarrer(uniteId)}
            >
              أعد السلسلة
            </button>
            <button
              type="button"
              className="btn btn-secondary min-h-[44px] w-full text-xs font-extrabold"
              onClick={() => setSelecteurOuvert(true)}
            >
              اختر وحدة أخرى
            </button>
          </div>
        </FocusShell>
        {feuilleUnites}
      </>
    );
  }

  // ── jeu (مباشرة من السؤال 1 فوق الطيّ) ──
  const p: Piege = serie[index];
  const aRepondu = reponse !== null;
  const verdict = aRepondu ? evaluerJugementFakh(reponse, p.vrai) : null;
  const bon = verdict?.bon ?? false;

  return (
    <>
      <FocusShell
        titre="صيّاد الفخاخ"
        progression={{ actuel: index + 1, total: serie.length }}
        onQuitter={onFermer}
        actionGauche={boutonUnite}
        onAide={() => setIndiceOuvert((v) => !v)}
        aideLabel="تلميح كشف الفخّ"
        testId="fakh-jeu"
      >
        <div className="space-y-3.5">
          {indiceOuvert && !aRepondu && (
            <p
              role="status"
              className="rounded-xl border border-forest/25 bg-sage-soft/40 px-3.5 py-2.5 text-xs font-semibold leading-relaxed text-forest"
            >
              الفخّ يظهر غالبًا في كلمة مطلقة (دائمًا، أبدًا، وحده، لا يتأثّر…). تحقّق إن كانت
              الجملة تصمد في كلّ الحالات.
            </p>
          )}

          <section className="carte p-4 sm:p-5">
            {p.question && (
              <p className="mb-2.5 rounded-xl border border-line bg-bg/75 px-3 py-2 text-xs leading-relaxed text-ink-soft">
                <strong className="font-extrabold text-forest">السؤال: </strong>
                {p.question}
              </p>
            )}
            <p className="text-[11px] font-extrabold text-mute">تلميذ أجاب:</p>
            <p
              className="mt-1.5 text-base font-bold leading-relaxed text-ink"
              data-testid="fakh-enonce"
            >
              «{p.enonce}»
            </p>
            <p className="mt-2 text-[11px] font-semibold text-mute">{p.lecon}</p>
          </section>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              data-testid="btn-fakh-piege"
              className={`min-h-[52px] rounded-2xl border-2 text-sm font-black transition ${
                aRepondu && reponse === false
                  ? bon
                    ? 'border-forest bg-sage-soft text-forest'
                    : 'border-clay bg-clay/12 text-clay'
                  : 'border-line bg-paper text-ink hover:border-forest'
              }`}
              onClick={() => juger(false)}
              disabled={aRepondu}
            >
              فخّ ✕
            </button>
            <button
              type="button"
              data-testid="btn-fakh-vrai"
              className={`min-h-[52px] rounded-2xl border-2 text-sm font-black transition ${
                aRepondu && reponse === true
                  ? bon
                    ? 'border-forest bg-sage-soft text-forest'
                    : 'border-clay bg-clay/12 text-clay'
                  : 'border-line bg-paper text-ink hover:border-forest'
              }`}
              onClick={() => juger(true)}
              disabled={aRepondu}
            >
              صحيح ✓
            </button>
          </div>

          {aRepondu && verdict && (
            <div className="space-y-3">
              <section
                role="status"
                data-testid="fakh-feedback"
                data-result={bon ? 'correct' : 'wrong'}
                className={`rounded-2xl border-2 p-4 ${
                  bon ? 'border-forest/45 bg-sage-soft/50' : 'border-clay/45 bg-clay/10'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-black">
                  <span className={bon ? 'text-forest' : 'text-clay'}>
                    {verdict.xpGagne > 0 ? (
                      <>
                        صيد ناجح · <BdiLtr>+{nb(verdict.xpGagne)} XP</BdiLtr>
                      </>
                    ) : (
                      verdict.badge
                    )}
                  </span>
                  <span className="font-bold text-ink">{verdict.resumeVerite}</span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-ink-soft">{p.explication}</p>
              </section>

              <button
                type="button"
                className="btn btn-primary min-h-[48px] w-full text-sm font-extrabold"
                onClick={suivant}
              >
                {index + 1 < serie.length ? 'الجملة التالية ←' : 'عرض الحصيلة ←'}
              </button>
            </div>
          )}
        </div>
      </FocusShell>
      {feuilleUnites}
    </>
  );
}
