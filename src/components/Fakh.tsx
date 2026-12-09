// صيّاد الفخاخ — « فخّ ولا صحيح؟ »
//
// Un énoncé, deux boutons, jamais de rouge. Un bon jugement vaut 2 XP ; une série
// de 8 jugements complets vaut +4, une seule fois. Une erreur n'enlève rien : elle
// montre l'explication et laisse continuer.
//
// Les énoncés ne sont pas inventés : `options[0]` d'un QCM est une affirmation juste,
// les suivantes sont les distracteurs voulus par l'auteur (voir utils/fakh.ts).

import { useEffect, useMemo, useState } from 'react';
import { Lock } from 'lucide-react';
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
  compterFakhGlobal,
  evaluerJugementFakh,
  formaterCompteurFakh,
  piegesOfficiels,
  serieFakh,
  type Piege,
} from '../utils/fakh';
import { sonApplaudissement, sonFaux, sonJuste } from '../utils/son';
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
  /** Unité proposée d'emblée (celle du jour) ; l'élève peut changer. */
  uniteInitiale?: string;
  onJugement: (cle: string) => void;
  onSerieFinie: (uniteId: string) => void;
  onFermer: () => void;
}

type Phase = 'choix' | 'jeu' | 'bilan';

export default function Fakh({ etat, uniteInitiale, onJugement, onSerieFinie, onFermer }: Props) {
  const [passActif, setPassActif] = useState<boolean>(() => estPassBacActif());
  useEffect(() => abonnerPassBac((e) => setPassActif(e.actif)), []);

  const jouables = useMemo(() => UNITES.filter((u) => serieFakh(u.id).length > 0), []);
  const [uniteId, setUniteId] = useState<string | null>(() => {
    if (uniteInitiale && serieFakh(uniteInitiale).length > 0) {
      return peutOuvrirPiegesUnite(uniteInitiale, estPassBacActif()) ? uniteInitiale : 'u1';
    }
    return null;
  });
  const [phase, setPhase] = useState<Phase>('choix');
  const [index, setIndex] = useState(0);
  const [reponse, setReponse] = useState<boolean | null>(null);
  const [justes, setJustes] = useState(0);

  const serie = uniteId ? serieFakh(uniteId) : [];
  const unite = uniteId ? UNITE_PAR_ID[uniteId] : undefined;
  const officiels = useMemo(() => piegesOfficiels(), []);
  const globalFakh = useMemo(() => compterFakhGlobal(), []);

  const demarrer = (id: string) => {
    if (!peutOuvrirPiegesUnite(id, passActif)) {
      demanderPassBac('pieges_88');
      return;
    }
    setUniteId(id);
    setIndex(0);
    setJustes(0);
    setReponse(null);
    setPhase('jeu');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const juger = (ditVrai: boolean) => {
    if (reponse !== null) return;
    const p = serie[index];
    const verdict = evaluerJugementFakh(ditVrai, p.vrai);
    setReponse(ditVrai);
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
    if (uniteId) onSerieFinie(uniteId);
    setPhase('bilan');
  };

  // ── choix de l'unité ──
  if (phase === 'choix') {
    return (
      <div dir="rtl" className="mx-auto max-w-3xl px-4 pb-28 pt-6">
        <div className="rangee rangee--entre mb-3 flex-wrap gap-2">
          <button type="button" className="btn-mini" onClick={onFermer}>
            <span className="block h-3.5 w-3.5"><IcoRetour /></span> رجوع
          </button>
          <span className="mention">
            {nb(globalFakh.totalPhrases)} جملة تفاعلية · {nb(globalFakh.totalPiegesOfficiels)} فخًّا وزاريًّا
          </span>
        </div>

        <header className="mb-4">
          <p className="oeil">المراجعة النشيطة · 2 دقائق</p>
          <h1 className="titre-1 mt-1">صيّاد الفخاخ</h1>
          <p className="petit doux mt-1">
            نعرضو عليك جملة، وأنت تقول: فخّ ولا صحيح؟ كلّ حكم صحيح يزيد نقطتين، والسلسلة الكاملة
            تزيد أربع نقاط. الغلط ما ينقصش والو.
          </p>
        </header>

        <div className="flex flex-col gap-2">
          {jouables.map((u) => {
            const av = avancementSerie(etat, u.id);
            const verrouillee = !peutOuvrirPiegesUnite(u.id, passActif);
            return (
              <div key={u.id} className="carte carte__ligne">
                <span className="mention mention--vert tnum" aria-hidden="true">{nb(u.numero)}</span>
                <div className="carte__texte mx-2 flex-1">
                  <p className="carte__titre">{u.titre}</p>
                  <p className="petit doux">
                    {formaterCompteurFakh(av.trouves, av.total)}
                    {verrouillee ? ' · Pass Bac' : ' · مجاني'}
                  </p>
                </div>
                <button
                  type="button"
                  data-testid={`fakh-start-${u.id}`}
                  className="btn-mini inline-flex items-center gap-1"
                  onClick={() => demarrer(u.id)}
                >
                  {verrouillee ? (
                    <>
                      <Lock className="h-3.5 w-3.5 text-honey-ink" aria-hidden="true" />
                      <span>Pass Bac</span>
                    </>
                  ) : av.finie ? (
                    'عاود'
                  ) : (
                    'ابدأ'
                  )}
                </button>
              </div>
            );
          })}
        </div>

        <section className="carte mt-5">
          <div className="carte__tete mb-2">
            <h2 className="carte__titre">الفخاخ الرسمية في البرنامج</h2>
            <span className="mention">{nb(officiels.length)} وحدة</span>
          </div>
          <ul className="flex flex-col gap-3">
            {officiels.map((o) => (
              <li key={o.uniteId}>
                <p className="oeil">{o.unite}</p>
                <ul className="mt-1 flex flex-col gap-1">
                  {o.items.map((p, i) => (
                    <li key={i} className="rangee items-start">
                      <span className="mt-1 block h-1.5 w-1.5 flex-none rounded-full bg-gold" aria-hidden="true" />
                      <span className="petit text-ink-soft">{p}</span>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </section>
      </div>
    );
  }

  // ── bilan ──
  if (phase === 'bilan' || !unite) {
    const total = serie.length;
    const xp = justes * 2;
    return (
      <div dir="rtl" className="mx-auto max-w-3xl px-4 py-8">
        <p className="oeil">صيّاد الفخاخ · {unite?.titre ?? ''}</p>
        <h1 className="titre-1 mt-1">خلصت السلسلة</h1>
        <p className="petit doux mt-1">
          ما كانش وقت، وما كانش عقاب. اللي صِدتو اليوم يبقى، واللي فاتك ترجع ليه بلا مشكل.
        </p>

        <section className="carte mt-4">
          <div className="rangee rangee--entre">
            <span className="oeil">الحصيلة</span>
            <span className="mention mention--or">{nb(total)} جمل</span>
          </div>
          <p className="carte__titre mt-2">
            {nb(justes)} من {nb(total)} أحكام صحيحة
          </p>
          <p className="petit doux mt-1">
            <BdiLtr>{nb(xp)} XP</BdiLtr> من الأحكام الصحيحة.
          </p>
          <p className="mention mention--vert mt-2">
            <span className="block h-3.5 w-3.5"><IcoVerifie /></span>
            {justes === total ? (
              <>سلسلة كاملة بلا غلطة · <BdiLtr>+4 XP</BdiLtr></>
            ) : (
              <>كمّلت السلسلة · <BdiLtr>+4 XP</BdiLtr></>
            )}
          </p>
          {justes < total && (
            <p className="petit doux mt-2">
              اللي فاتك ما يضيعش: كلّ فخّ عندو شرح في «صيّاد الفخاخ»، وعاود السلسلة وقت ما تحب.
            </p>
          )}
        </section>

        <div className="mt-4 flex flex-col gap-2">
          <BoutonPartagerCarte
            donnees={{
              badgeAr: 'صيّاد الفخاخ · باك علوم تجريبية',
              titreAr: unite ? `الوحدة ${nb(unite.numero)} · ${unite.titre}` : 'صيّاد الفخاخ الرسمية',
              scorePrincipal: `${nb(justes)} / ${nb(total)}`,
              sousTitreAr:
                justes === total
                  ? 'صِدتُ كلّ الفخاخ بلا غلطة!'
                  : `أصبتُ في ${formaterCompteurFakh(justes, total)} بنجاح`,
              detailsAr: [`+${nb(xp + 4)} XP · تدريب ضدّ الفخاخ الرسمية`],
              accent: justes === total ? 'honey' : 'forest',
            }}
            nomFichier={`bousala-fakh-${unite?.id ?? 'unite'}.png`}
            label="شارك نتيجة صيّاد الفخاخ (PNG)"
          />
          <button type="button" className="btn btn--primaire w-full" onClick={() => uniteId && demarrer(uniteId)}>
            عاود السلسلة
          </button>
          <button type="button" className="btn btn--secondaire w-full" onClick={() => setPhase('choix')}>
            وحدة أخرى
          </button>
          <button type="button" className="btn btn--secondaire w-full" onClick={onFermer}>
            رجوع إلى التدريبات
          </button>
        </div>
      </div>
    );
  }

  // ── jeu ──
  const p: Piege = serie[index];
  const aRepondu = reponse !== null;
  const verdict = aRepondu ? evaluerJugementFakh(reponse, p.vrai) : null;
  const bon = verdict?.bon ?? false;

  return (
    <div dir="rtl" className="mx-auto max-w-3xl px-4 pb-28 pt-6" data-testid="fakh-jeu">
      <div className="rangee rangee--entre mb-3">
        <button type="button" className="btn-mini" onClick={() => setPhase('choix')}>
          <span className="block h-3.5 w-3.5"><IcoRetour /></span> رجوع
        </button>
        <span className="mention tnum">
          {nb(index + 1)} من {nb(serie.length)}
        </span>
      </div>

      <header className="mb-4">
        <p className="oeil">صيّاد الفخاخ · {unite.titre}</p>
        <div className="jauge mt-2" aria-hidden="true">
          <div className="jauge__r" style={{ width: `${Math.round((index / serie.length) * 100)}%` }} />
        </div>
      </header>

      <section className="carte mb-3">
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
          libelle="تلميح المستكشف"
          className=""
          indice={'الفخّ يبان غالبًا في كلمة مطلقة: دائمًا، أبدًا، وحده، لا يتأثّر… اسأل نفسك: هل هذا صحيح في كل الحالات؟'}
        />
      )}

      <div className="mt-3 flex gap-2">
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
        <>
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
        </>
      )}
    </div>
  );
}
