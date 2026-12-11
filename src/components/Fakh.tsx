// صيّاد الفخاخ — دخول مباشر إلى السؤال 1 بجولات قصيرة من 5 أسئلة:
//   • بلا شاشة إعداد مسبقة: يفتح فورًا على الوحدة النشطة المسموحة (مع مبدّل وحدة في الشريط العلوي)
//   • كل جولة 5 جمل فقط عبر decouperMancheFakh مع شاشة فوز سريعة وزر «جولة أخرى (3 د)»
//   • يحترم قفل Pass Bac للوحدات 2–11 مع بقاء الوحدة 1 مجانية بالكامل

import { useEffect, useMemo, useState } from 'react';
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
  decouperMancheFakh,
  evaluerJugementFakh,
  formaterCompteurFakh,
  serieFakh,
  type Piege,
} from '../utils/fakh';
import { sonApplaudissement, sonFaux, sonJuste } from '../utils/son';
import { noterReponse } from '../utils/stats';
import {
  classerErreurEnBucket,
  enregistrerFuite,
  enregistrerReparationFuite,
} from '../utils/radarFuites';
import { IcoRetour, IcoVerifie } from './Icones';
import GuideIndice from './GuideIndice';
import MascotteKunz from './MascotteKunz';
import BoutonPartagerCarte from './BoutonPartagerCarte';
import { BdiLtr } from './BdiLtr';

interface Props {
  etat: Etat;
  /** Unité proposée d'emblée (celle du jour) ; l'élève peut changer dans l'en-tête. */
  uniteInitiale?: string;
  onJugement: (cle: string) => void;
  onSerieFinie: (uniteId: string) => void;
  onFermer: () => void;
}

type Phase = 'jeu' | 'bilan';

function choisirUniteDepart(
  etat: Etat,
  uniteInitiale: string | undefined,
  passActif: boolean,
): string {
  const candidates = [uniteInitiale, etat.onboarding?.uniteDepart, 'u1'];
  for (const id of candidates) {
    if (id && serieFakh(id).length > 0 && peutOuvrirPiegesUnite(id, passActif)) {
      return id;
    }
  }
  const premiereJouable = UNITES.find(
    (u) => serieFakh(u.id).length > 0 && peutOuvrirPiegesUnite(u.id, passActif),
  );
  return premiereJouable?.id ?? 'u1';
}

export default function Fakh({ etat, uniteInitiale, onJugement, onSerieFinie, onFermer }: Props) {
  const [passActif, setPassActif] = useState<boolean>(() => estPassBacActif());
  useEffect(() => abonnerPassBac((e) => setPassActif(e.actif)), []);

  const jouables = useMemo(() => UNITES.filter((u) => serieFakh(u.id).length > 0), []);
  const [uniteId, setUniteId] = useState<string>(() =>
    choisirUniteDepart(etat, uniteInitiale, estPassBacActif()),
  );
  const [phase, setPhase] = useState<Phase>('jeu');
  const [manche, setManche] = useState(0);
  const [index, setIndex] = useState(0);
  const [reponse, setReponse] = useState<boolean | null>(null);
  const [justes, setJustes] = useState(0);

  const poolComplet = useMemo(() => serieFakh(uniteId), [uniteId]);
  const serie = useMemo(() => decouperMancheFakh(poolComplet, manche), [poolComplet, manche]);
  const unite = UNITE_PAR_ID[uniteId];

  const changerUnite = (nouvelleId: string) => {
    if (!peutOuvrirPiegesUnite(nouvelleId, passActif)) {
      demanderPassBac('pieges_88');
      return;
    }
    setUniteId(nouvelleId);
    setManche(0);
    setIndex(0);
    setJustes(0);
    setReponse(null);
    setPhase('jeu');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const nouvelleManche = () => {
    setManche((m) => m + 1);
    setIndex(0);
    setJustes(0);
    setReponse(null);
    setPhase('jeu');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const juger = (ditVrai: boolean) => {
    if (reponse !== null) return;
    const p = serie[index];
    if (!p) return;
    const verdict = evaluerJugementFakh(ditVrai, p.vrai);
    setReponse(ditVrai);
    noterReponse('exercice', verdict.bon);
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
      return;
    }
    sonApplaudissement();
    onSerieFinie(uniteId);
    setPhase('bilan');
  };

  // ── شاشة الفوز السريعة بعد 5 أسئلة ──
  if (phase === 'bilan' || !unite || serie.length === 0) {
    const total = serie.length;
    const xp = justes * 2;
    return (
      <div dir="rtl" className="mx-auto max-w-2xl px-4 py-8" data-testid="fakh-bilan">
        <div className="feedback-reveal">
          <p className="oeil">صيّاد الفخاخ · {unite?.titre ?? ''}</p>
          <h1 className="titre-1 mt-1">أنهيت الجولة!</h1>

          <section className="carte mt-4">
            <div className="rangee rangee--entre">
              <span className="oeil">الحصيلة</span>
              <span className="mention mention--or tnum">{nb(total)} أسئلة</span>
            </div>
            <p className="carte__titre mt-2 tnum">
              {nb(justes)} من {nb(total)} أحكام صحيحة
            </p>
            <p className="mention mention--vert mt-2">
              <span className="block h-3.5 w-3.5"><IcoVerifie /></span>
              {justes === total ? (
                <>جولة مثالية بلا خطأ · <BdiLtr>+{nb(xp + 4)} XP</BdiLtr></>
              ) : (
                <>أحسنت الاستمرار · <BdiLtr>+{nb(xp + 4)} XP</BdiLtr></>
              )}
            </p>
          </section>

          <div className="mt-4 flex flex-col gap-2.5">
            <button
              type="button"
              data-testid="btn-fakh-next-round"
              className="btn btn--primaire w-full"
              onClick={nouvelleManche}
            >
              جولة أخرى (3 د)
            </button>
            <button
              type="button"
              data-testid="btn-fakh-done"
              className="btn btn--secondaire w-full"
              onClick={onFermer}
            >
              كافي لليوم
            </button>
            <BoutonPartagerCarte
              donnees={{
                badgeAr: 'صيّاد الفخاخ · باك علوم تجريبية',
                titreAr: unite ? `الوحدة ${nb(unite.numero)} · ${unite.titre}` : 'صيّاد الفخاخ الرسمية',
                scorePrincipal: `${nb(justes)} / ${nb(total)}`,
                sousTitreAr:
                  justes === total
                    ? 'صِدتُ كلّ الفخاخ بلا غلطة!'
                    : `أصبتُ في ${formaterCompteurFakh(justes, total)} بنجاح`,
                detailsAr: [`+${nb(xp + 4)} XP · جولة 5 فخاخ رسمية`],
                accent: justes === total ? 'honey' : 'forest',
              }}
              nomFichier={`bousala-fakh-${unite?.id ?? 'unite'}.png`}
              label="شارك نتيجتك (PNG)"
            />
          </div>
        </div>
      </div>
    );
  }

  // ── السؤال المباشر (1..5) ──
  const p: Piege = serie[index];
  const aRepondu = reponse !== null;
  const verdict = aRepondu ? evaluerJugementFakh(reponse, p.vrai) : null;
  const bon = verdict?.bon ?? false;

  return (
    <div dir="rtl" className="mx-auto max-w-2xl px-4 pb-28 pt-5" data-testid="fakh-jeu">
      <h1 className="sr-only">صيّاد الفخاخ · {unite.titre}</h1>
      {/* شريط علوي موحّد: خروج + مبدّل وحدة سريع + عدّاد 5 أسئلة */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <button type="button" className="btn-mini shrink-0" onClick={onFermer}>
          <span className="block h-3.5 w-3.5"><IcoRetour /></span> رجوع
        </button>

        <select
          aria-label="تغيير الوحدة في صيّاد الفخاخ"
          data-testid="fakh-unit-select"
          value={uniteId}
          onChange={(e) => changerUnite(e.target.value)}
          className="field min-h-[38px] max-w-[230px] flex-1 py-1 text-xs font-bold"
        >
          {jouables.map((u) => {
            const verrouillee = !peutOuvrirPiegesUnite(u.id, passActif);
            return (
              <option key={u.id} value={u.id}>
                الوحدة {nb(u.numero)} · {u.titre}
                {verrouillee ? ' (Pass Bac)' : ''}
              </option>
            );
          })}
        </select>

        <span className="mention tnum shrink-0">
          {nb(index + 1)} / {nb(serie.length)}
        </span>
      </div>

      {/* شريط تقدّم من 5 مقاطع */}
      <div className="mb-4 grid grid-cols-5 gap-1.5" aria-hidden="true">
        {serie.map((item, idx) => (
          <span
            key={item.cle}
            className={`h-1.5 rounded-full transition-colors duration-300 ${
              idx < index
                ? 'bg-forest'
                : idx === index
                  ? 'bg-honey-ink'
                  : 'bg-line'
            }`}
          />
        ))}
      </div>

      {/* بطاقة الجملة بحركة دخول سلسة */}
      <section key={`${uniteId}-${manche}-${p.cle}`} className="carte question-enter mb-3">
        {p.question && (
          <div className="mb-3 rounded-xl border border-line bg-bg/75 px-3 py-2 text-xs leading-relaxed">
            <span className="font-extrabold text-forest">السؤال: </span>
            <span className="font-semibold text-ink">{p.question}</span>
          </div>
        )}
        <span className="mention">تلميذ أجاب</span>
        <p className="mt-2 text-[15px] font-semibold leading-relaxed text-ink" data-testid="fakh-enonce">
          «{p.enonce}»
        </p>
        <p className="petit doux mt-2">من درس: {p.lecon}</p>
      </section>

      {!aRepondu && (
        <GuideIndice
          humeur="piege"
          libelle="تلميح سريع"
          className=""
          indice="انتبه للكلمات المطلقة مثل: دائمًا، أبدًا، وحده، لا يتأثّر…"
        />
      )}

      <div className="mt-3 flex gap-2.5">
        <button
          type="button"
          data-testid="btn-fakh-piege"
          className={`btn flex-1 border-2 ${
            aRepondu && reponse === false
              ? bon
                ? 'border-forest bg-sage-soft text-forest'
                : 'border-clay bg-clay/12 text-clay'
              : 'btn--secondaire'
          }`}
          onClick={() => juger(false)}
          disabled={aRepondu}
        >
          فخّ
        </button>
        <button
          type="button"
          data-testid="btn-fakh-vrai"
          className={`btn flex-1 border-2 ${
            aRepondu && reponse === true
              ? bon
                ? 'border-forest bg-sage-soft text-forest'
                : 'border-clay bg-clay/12 text-clay'
              : 'btn--secondaire'
          }`}
          onClick={() => juger(true)}
          disabled={aRepondu}
        >
          صحيح
        </button>
      </div>

      {aRepondu && verdict && (
        <div className="feedback-reveal">
          <section
            role="status"
            data-testid="fakh-feedback"
            data-result={bon ? 'correct' : 'wrong'}
            className={`carte mt-3 border-2 ${
              bon
                ? 'border-forest/45 bg-sage-soft/60'
                : 'border-clay/50 bg-clay/10'
            }`}
          >
            <div className="rangee rangee--galerie flex-wrap gap-2">
              <span
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-black ${
                  bon ? 'bg-forest text-on-primary' : 'bg-clay text-on-primary'
                }`}
              >
                {verdict.xpGagne > 0 ? (
                  <>
                    <span>صيد ناجح ·</span>
                    <BdiLtr>+{nb(verdict.xpGagne)} XP</BdiLtr>
                  </>
                ) : (
                  verdict.badge
                )}
              </span>
              <span className="petit font-bold text-ink">{verdict.resumeVerite}</span>
            </div>
            <p className="petit mt-2 text-ink-soft">{p.explication}</p>
            {!bon && verdict.messageMascotte && (
              <div className="mt-3">
                <MascotteKunz
                  compact
                  humeur="encouragement"
                  message={verdict.messageMascotte}
                />
              </div>
            )}
          </section>
          <button type="button" className="btn btn--primaire mt-3 w-full" onClick={suivant}>
            {index + 1 < serie.length ? 'الجملة التالية' : 'شوف الحصيلة'}
          </button>
        </div>
      )}
    </div>
  );
}
