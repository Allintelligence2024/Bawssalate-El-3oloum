// التدريبات — 620 سؤالًا (500 اختيار + 120 تعريفًا محوّلًا) موزّعة على 49 محورًا.
// جولة تكيّفية من 10 أسئلة لكل محور (P3.1: سلّم درجات — نجاحان ↑، خطآن ↓ + دعوة للدرس). لا مؤقّت ولا نسبة مئوية:
// الإجابة الخاطئة رسالة لطيفة + إعادة ترتيب الخيارات، والصحيحة تُسجَّل في الحالة.

import { useEffect, useState } from 'react';
import type { Etat } from '../types';
import { DOMAINES, UNITES, UNITE_PAR_ID } from '../data/programme';
import { LISTE_ATELIERS_CARTES, type DomaineAtelierId } from '../data/ateliersCartes';
import { AXES, TOTAL_QCM, TOTAL_DEFS } from '../data/drills/axes';
import type { AxeDrill } from '../data/drills/axes';
import type { ItemDrill } from '../data/drills/types';
import type { QcmLecon } from '../data/qcmLecons';
import { nb } from '../utils/dates';
import { chargerDomaineDeUnite } from '../utils/drills';
import {
  appliquerReponse,
  bilanAdaptatif,
  demarrerAdaptatif,
  prochainItemAdaptatif,
  TAILLE_SESSION_ADAPTATIVE,
  type EtatAdaptatif,
  type Evenement,
} from '../utils/adaptatif';
import { BdiLtr, ScientificText } from './BdiLtr';
import { ChoixUnique } from './Communs';
import { IcoRetour } from './Icones';

interface Props {
  etat: Etat;
  /** الفتح المباشر: قائمة الأسئلة (افتراضيًا) أو ورشات الخرائط الذهنية. */
  vueInitiale?: 'liste' | 'ateliers';
  /** الوحدة المستهدفة للتمرير التلقائي إليها عند القدوم من «مستواي». */
  uniteInitiale?: string;
  onItemReussi: (id: string, erreurs?: number) => void;
  onOuvrirAtelier: () => void;
  onOuvrirAtelierCarte?: (atelierId: string) => void;
  onOuvrirImmunite: () => void;
  onOuvrirOrogenese: () => void;
  onOuvrirStructureTerre: () => void;
  onOuvrirMethodo: () => void;
  onOuvrirUltimes: () => void;
  onOuvrirFlashcards: () => void;
  /** مخطّطات للتسمية (P1.6) */
  onOuvrirSchemas: () => void;
  /** التركيب الحرّ — 11 وضعية (P1.3) */
  onOuvrirSyntheses: () => void;
  /** دعوة الدرس بعد خطأين (P1.4 ↔ P3.1) */
  onOuvrirLecon: (lessonId: string) => void;
}

type Portee = { kind: 'axe'; axe: AxeDrill };
type Vue =
  | { type: 'ateliers' }
  | { type: 'liste' }
  | { type: 'seance'; portee: Portee; pool: ItemDrill[]; adaptatif: EtatAdaptatif; courant: ItemDrill }
  | { type: 'bilan'; portee: Portee; adaptatif: EtatAdaptatif };

const TAILLE_JOUR = TAILLE_SESSION_ADAPTATIVE;

export default function Exercices({
  etat,
  vueInitiale = 'liste',
  uniteInitiale,
  onItemReussi,
  onOuvrirAtelier,
  onOuvrirAtelierCarte,
  onOuvrirImmunite,
  onOuvrirOrogenese,
  onOuvrirStructureTerre,
  onOuvrirLecon,
}: Props) {
  const [vue, setVue] = useState<Vue>(() => ({ type: vueInitiale }));
  const [enCharge, setEnCharge] = useState(false);
  const [filtreDomaine, setFiltreDomaine] = useState<'tous' | DomaineAtelierId>('tous');
  const [filtreMode, setFiltreMode] = useState<'tous' | 'cas' | 'restants'>('tous');
  const reussis = new Set(Object.keys(etat.drills ?? {}));

  useEffect(() => {
    if (!uniteInitiale || vue.type !== 'liste') return;
    const el = document.getElementById(`ex-unite-${uniteInitiale}`);
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [uniteInitiale, vue.type]);

  async function demarrer(portee: Portee): Promise<void> {
    setEnCharge(true);
    try {
      const tous = await chargerDomaineDeUnite(portee.axe.u);
      const pool = tous.filter((i) => i.a === portee.axe.id);
      const adaptatif = demarrerAdaptatif(pool);
      const courant = prochainItemAdaptatif(pool, adaptatif, reussis);
      if (!courant) {
        setVue({ type: 'bilan', portee, adaptatif });
        return;
      }
      setVue({ type: 'seance', portee, pool, adaptatif, courant });
    } finally {
      setEnCharge(false);
    }
  }

  // درس الوحدة الذي نقترحه بعد خطأين: الجاري أو الأول غير المُنهى، وإلا أول درس
  function leconAConseiller(u: number): string {
    const unite = UNITES.find((x) => x.numero === u);
    if (!unite) return '';
    const ids = [...(unite.prerequis ?? []), ...unite.lessonIds];
    return ids.find((id) => etat.progression[id]?.statut === 'en_cours') ?? ids.find((id) => etat.progression[id]?.statut !== 'terminee') ?? ids[0];
  }

  if (vue.type === 'seance') {
    return (
      <Seance
        vue={vue}
        onItemReussi={onItemReussi}
        onReponse={(juste) =>
          setVue((v) => (v.type === 'seance' ? { ...v, adaptatif: appliquerReponse(v.adaptatif, v.courant, juste).etat } : v))
        }
        onSuivant={() =>
          setVue((v) => {
            if (v.type !== 'seance') return v;
            if (v.adaptatif.historique.length >= TAILLE_JOUR) return { type: 'bilan', portee: v.portee, adaptatif: v.adaptatif };
            const suivant = prochainItemAdaptatif(v.pool, v.adaptatif, reussis);
            return suivant ? { ...v, courant: suivant } : { type: 'bilan', portee: v.portee, adaptatif: v.adaptatif };
          })
        }
        onOuvrirCours={() => onOuvrirLecon(leconAConseiller(vue.portee.axe.u))}
        onArreter={() => setVue({ type: 'bilan', portee: vue.portee, adaptatif: vue.adaptatif })}
      />
    );
  }

  if (vue.type === 'bilan') {
    const b = bilanAdaptatif(vue.adaptatif);
    const marches = Array.from({ length: vue.adaptatif.max - vue.adaptatif.min + 1 }, (_, k) => (vue.adaptatif.min + k) as 1 | 2 | 3);
    return (
      <div className="mx-auto max-w-3xl px-4 pb-28 pt-8">
        <section className="card p-6">
          <p className="eyebrow">حصيلة الجولة · {vue.portee.axe.titre}</p>
          <h1 className="font-naskh mt-2 text-2xl font-black leading-tight">{b.phrase}</h1>
          <div className="mt-4 flex items-end gap-2" aria-label="سلّم الدرجات">
            {marches.map((m) => (
              <div key={m} className="flex flex-col items-center gap-1">
                <div
                  className={`w-12 rounded-t-xl ${m <= b.sommet ? 'bg-forest' : 'bg-line'} ${m === b.finale ? 'ring-2 ring-gold' : ''}`}
                  style={{ height: `${24 + m * 16}px` }}
                />
                <span className="text-[11px] font-bold text-mute">{m === 1 ? 'أساس' : m === 2 ? 'متوسّط' : 'متقدّم'}</span>
              </div>
            ))}
          </div>
          <p className="mt-3 text-sm text-ink-soft">
            {b.total === 0
              ? 'لا أسئلة متاحة في هذا المحور بعد.'
              : `${nb(b.total)} أسئلة · أعلى درجة: ${b.sommet === 1 ? 'الأساس' : b.sommet === 2 ? 'المتوسّطة' : 'المتقدّمة'} · انتهيت على ${b.finale === 1 ? 'الأساس' : b.finale === 2 ? 'المتوسّطة' : 'المتقدّمة'}.`}
          </p>
          {vue.adaptatif.max < 3 && (
            <p className="mt-2 text-[11px] leading-relaxed text-mute">
              الدرجة المتقدّمة تُفتح حين تصل أسئلتها الموثّقة إلى البنك — لا نعرض سلّمًا بدرجة فارغة.
            </p>
          )}
          <div className="mt-5 grid gap-2">
            <button type="button" onClick={() => void demarrer(vue.portee)} className="btn btn-primary w-full text-sm">
              جولة أخرى في هذا المحور
            </button>
            <button type="button" onClick={() => setVue({ type: 'liste' })} className="btn btn-ghost w-full text-sm">
              رجوع إلى المحاور
            </button>
          </div>
        </section>
      </div>
    );
  }

  // ───────────── ورشات الخرائط الذهنية (30 خريطة بصرية تفاعلية تغطّي الوحدات الـ 11) ─────────────
  if (vue.type === 'ateliers') {
    const ouvrirAtelierParId = (id: string) => {
      if (onOuvrirAtelierCarte) {
        onOuvrirAtelierCarte(id);
        return;
      }
      if (id === 'immunite') onOuvrirImmunite();
      else if (id === 'orogenese') onOuvrirOrogenese();
      else if (id === 'structure') onOuvrirStructureTerre();
      else onOuvrirAtelier();
    };

    const total = LISTE_ATELIERS_CARTES.length;
    const nbFaits = LISTE_ATELIERS_CARTES.filter((a) => Boolean(etat.ateliers?.[a.id])).length;
    const nbCas = LISTE_ATELIERS_CARTES.filter((a) => a.categorie === 'cas').length;

    const compteDomaine = (dom: DomaineAtelierId) =>
      LISTE_ATELIERS_CARTES.filter((a) => a.domaineId === dom).length;

    const filtres = LISTE_ATELIERS_CARTES.filter((a) => {
      if (filtreDomaine !== 'tous' && a.domaineId !== filtreDomaine) return false;
      if (filtreMode === 'cas' && a.categorie !== 'cas') return false;
      if (filtreMode === 'restants' && Boolean(etat.ateliers?.[a.id])) return false;
      return true;
    });

    // تجميع الورشات حسب الوحدة للحفاظ على تنظيم بصري واضح دون تشتّت
    const groupesParUnite: { uniteId: string; numero: number; titreUnite: string; items: typeof filtres }[] = [];
    for (const a of filtres) {
      let g = groupesParUnite.find((x) => x.uniteId === a.uniteId);
      if (!g) {
        const u = UNITE_PAR_ID[a.uniteId];
        g = {
          uniteId: a.uniteId,
          numero: a.uniteNumero,
          titreUnite: u?.titre ?? `الوحدة ${nb(a.uniteNumero)}`,
          items: [],
        };
        groupesParUnite.push(g);
      }
      g.items.push(a);
    }

    return (
      <div dir="rtl" className="mx-auto max-w-3xl px-4 pb-28 pt-6">
        <header className="mb-5">
          <p className="oeil">
            {nb(total)} خريطة فهم تفاعلية · 11 وحدة · 3 خطوات سريعة (~3 د)
          </p>
          <h1 className="titre-1 mt-1">ورشات الخرائط الذهنية</h1>
          <p className="petit doux mt-1.5">
            آليات علمية أساسية و{nb(nbCas)} حالة تطبيقية متنوعة: ابنِ الخريطة البصرية بنقرة واحدة،
            اربط السبب بالنتيجة، ثمّ احتفظ بالبطاقة المكتملة والملخّص الصوتي.
          </p>
        </header>

        {/* شريط التقدّم الإجمالي */}
        <section className="carte mb-4 p-4">
          <div className="flex items-baseline justify-between gap-2">
            <p className="oeil">تقدّمك في خرائط الفهم</p>
            <p className="tnum text-sm font-extrabold text-forest">
              <BdiLtr>{nb(nbFaits)} / {nb(total)}</BdiLtr> خرائط منجزة
            </p>
          </div>
          <div className="jauge mt-2.5 h-2" aria-hidden="true">
            <div
              className="jauge__r"
              style={{ width: `${total > 0 ? (nbFaits / total) * 100 : 0}%` }}
            />
          </div>
        </section>

        {/* شريط تصفية المجالات الموحّد */}
        <div
          className="mb-2.5 grid grid-cols-2 gap-1 rounded-2xl border border-line bg-paper p-1 sm:grid-cols-4"
          role="tablist"
          aria-label="تصفية الورشات حسب المجال"
        >
          {(
            [
              ['tous', `الكل (${nb(total)})`],
              ['d1', `المجال 1 (${nb(compteDomaine('d1'))})`],
              ['d2', `المجال 2 (${nb(compteDomaine('d2'))})`],
              ['d3', `المجال 3 (${nb(compteDomaine('d3'))})`],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={filtreDomaine === id}
              onClick={() => setFiltreDomaine(id)}
              className={`min-h-[38px] rounded-xl px-2 text-xs font-extrabold transition-colors ${
                filtreDomaine === id ? 'bg-forest text-paper' : 'text-ink-soft hover:text-forest'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* تصفية فرعية سريعة: الكل / حالات تطبيقية / المتبقّية */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex flex-wrap gap-1.5" role="group" aria-label="نوع الورشات">
            {(
              [
                ['tous', 'الكل'],
                ['cas', `حالات تطبيقية (${nb(nbCas)})`],
                ['restants', 'المتبقّية فقط'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                aria-pressed={filtreMode === id}
                onClick={() => setFiltreMode(id)}
                className={`rounded-xl border px-3 py-1.5 text-xs font-extrabold transition-colors ${
                  filtreMode === id
                    ? 'border-forest bg-sage-soft text-forest'
                    : 'border-line bg-paper text-ink-soft hover:border-forest/40'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <p className="tnum text-xs font-bold text-mute">
            عرض {nb(filtres.length)} {filtres.length >= 3 && filtres.length <= 10 ? 'ورشات' : 'ورشة'}
          </p>
        </div>

        {groupesParUnite.length === 0 ? (
          <section className="carte p-6 text-center">
            <p className="font-naskh text-base font-extrabold text-ink">
              أنجزت كل الورشات في هذا الفلتر!
            </p>
            <button
              type="button"
              onClick={() => {
                setFiltreDomaine('tous');
                setFiltreMode('tous');
              }}
              className="btn btn-secondary mt-3 text-xs"
            >
              عرض كل الورشات ({nb(total)})
            </button>
          </section>
        ) : (
          <div className="space-y-6">
            {groupesParUnite.map((groupe) => {
              const faitsUnite = groupe.items.filter((a) => Boolean(etat.ateliers?.[a.id])).length;
              return (
                <section key={groupe.uniteId} aria-label={`الوحدة ${nb(groupe.numero)}`}>
                  <div className="mb-2.5 flex items-baseline justify-between gap-2 border-b border-line pb-1.5">
                    <h2 className="font-naskh text-base font-extrabold text-ink">
                      الوحدة {nb(groupe.numero)} · {groupe.titreUnite}
                    </h2>
                    <BdiLtr className="tnum shrink-0 text-xs font-bold text-mute">
                      {nb(faitsUnite)} / {nb(groupe.items.length)}
                    </BdiLtr>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    {groupe.items.map((atelier) => {
                      const faite = Boolean(etat.ateliers?.[atelier.id]);
                      const numeroGlobal =
                        LISTE_ATELIERS_CARTES.findIndex((x) => x.id === atelier.id) + 1;
                      return (
                        <article
                          key={atelier.id}
                          className={`carte flex flex-col justify-between p-4 ${
                            faite ? 'border-forest/45 bg-sage-soft/25' : ''
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                              <span
                                className={
                                  atelier.categorie === 'cas'
                                    ? 'font-extrabold text-honey-ink'
                                    : 'text-mute'
                                }
                              >
                                {nb(numeroGlobal)} ·{' '}
                                {atelier.categorie === 'cas' ? 'حالة تطبيقية' : 'آلية علمية'}
                              </span>
                              <span className="tnum shrink-0 font-extrabold text-forest">
                                {faite
                                  ? 'مُنجَز ✓'
                                  : `${atelier.duree} · ${nb(atelier.noeuds.length)} عقد`}
                              </span>
                            </div>
                            <h3 className="font-naskh mt-2 text-base font-extrabold leading-snug text-ink">
                              {atelier.titre}
                            </h3>
                            <p className="mt-1.5 text-xs leading-relaxed text-ink-soft">
                              {atelier.resumeCourt}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => ouvrirAtelierParId(atelier.id)}
                            className={`btn mt-4 min-h-[40px] w-full text-xs ${
                              faite ? 'btn-secondary' : 'btn-primary'
                            }`}
                          >
                            {faite ? 'إعادة فتح الخريطة ✓' : 'ابنِ الخريطة الآن'}
                          </button>
                        </article>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // ───────────── قائمة المحاور (بنك الأسئلة المفتوح لكل الوحدات) ─────────────
  return (
    <div dir="rtl" className="mx-auto max-w-3xl px-4 pb-28 pt-6">
      <header className="mb-5">
        <p className="oeil">بنك الأسئلة · مفتوح لكل الوحدات</p>
        <h1 className="titre-1 mt-1">تمارين البرنامج</h1>
        <p className="petit doux mt-1.5">
          {nb(TOTAL_QCM)} سؤال اختيار و {nb(TOTAL_DEFS)} تعريفًا موزّعة على {nb(AXES.length)} محورًا من
          البرنامج الرسمي. جولة واحدة = {nb(TAILLE_JOUR)} أسئلة، بلا مؤقّت وبلا قفل.
        </p>
      </header>

      <section className="carte p-4">
        <div className="flex items-baseline justify-between gap-2">
          <p className="oeil">حصيلتك في البنك</p>
          <p className="tnum text-sm font-extrabold text-forest">
            <BdiLtr>{nb(reussis.size)} / {nb(TOTAL_QCM + TOTAL_DEFS)}</BdiLtr>
          </p>
        </div>
        <div className="jauge mt-2.5 h-2" aria-hidden="true">
          <div
            className="jauge__r"
            style={{ width: `${Math.min(100, (reussis.size / (TOTAL_QCM + TOTAL_DEFS)) * 100)}%` }}
          />
        </div>
      </section>

      <div className="mt-5 space-y-4">
        {DOMAINES.map((d) => (
          <section key={d.id} className="carte overflow-hidden p-0">
            <div className="border-b border-line bg-sage-soft/45 px-5 py-3">
              <p className="font-naskh text-base font-extrabold text-ink">{d.titre}</p>
            </div>
            <div className="divide-y divide-line">
              {d.unites.map((uid) => {
                const u = UNITE_PAR_ID[uid];
                const axes = AXES.filter((a) => a.u === u.numero);
                const items = axes.reduce((s, a) => s + a.qcm + a.defs, 0);
                const faits = axes.reduce((s, a) => s + compteFaitsAxe(etat, a), 0);
                const estCible = uniteInitiale === uid;
                return (
                  <div
                    key={uid}
                    id={`ex-unite-${uid}`}
                    className={`px-5 py-4 transition-colors ${
                      estCible ? 'bg-sage-soft/35 ring-1 ring-inset ring-forest/40' : ''
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="text-sm font-extrabold text-ink">
                        {nb(u.numero)}. {u.titre}
                      </p>
                      <span className="tnum shrink-0 text-[11px] font-bold text-mute">
                        <BdiLtr>{nb(faits)} / {nb(items)}</BdiLtr>
                      </span>
                    </div>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {axes.map((a) => {
                        const f = compteFaitsAxe(etat, a);
                        const total = a.qcm + a.defs;
                        const complet = f === total;
                        return (
                          <button
                            key={a.id}
                            type="button"
                            disabled={enCharge}
                            onClick={() => demarrer({ kind: 'axe', axe: a })}
                            className={`chip text-[11px] font-bold transition-colors ${
                              complet
                                ? 'border-forest bg-sage text-forest-deep'
                                : 'border-line bg-paper text-ink-soft hover:border-forest/50'
                            }`}
                          >
                            <ScientificText text={a.titre.replace(/^\d+\.\d+\s*—?\s*/, '')} />{' '}
                            <span className="tnum font-normal opacity-75">
                              <BdiLtr>{`(${complet ? '✓' : `${nb(f)}/${nb(total)}`})`}</BdiLtr>
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

// عناصر المحور المُجابة — نقرأها من قائمة المعرّفات الثابتة في البنك (بلا تحميل الجزء)
function compteFaitsAxe(etat: Etat, a: AxeDrill): number {
  const faits = etat.drills ?? {};
  return a.ids.filter((id) => faits[id]).length;
}

// ───────────── الجولة ─────────────

interface PropsSeance {
  vue: Extract<Vue, { type: 'seance' }>;
  onItemReussi: (id: string, erreurs?: number) => void;
  onReponse: (juste: boolean) => void;
  onSuivant: () => void;
  onOuvrirCours: () => void;
  onArreter: () => void;
}

const NOM_MARCHE: Record<1 | 2 | 3, string> = { 1: 'الأساس', 2: 'المتوسّطة', 3: 'المتقدّمة' };

function Seance({ vue, onItemReussi, onReponse, onSuivant, onOuvrirCours, onArreter }: PropsSeance) {
  const [repondu, setRepondu] = useState(false);
  const [erreurPremierEssai, setErreurPremierEssai] = useState(false);
  const [evenement, setEvenement] = useState<Evenement>(null);
  const [inviter, setInviter] = useState(false);
  const item = vue.courant;
  const numero = vue.adaptatif.historique.length + 1;

  // P-1.3 (D6) : quand l'explication n'est pas encore rédigée (items def avec e:""),
  // on n'affiche PAS la réponse à la place — l'élève relit la leçon, la réponse reste sienne.
  const qcm: QcmLecon = {
    question: item.q,
    options: item.o,
    explication: item.e || 'هذا مصطلح من البرنامج: راجع بطاقة الدرس ثم أعِد المحاولة.',
  };

  const dernier = numero >= TAILLE_JOUR;

  return (
    <div className="mx-auto max-w-3xl px-4 pb-28 pt-8">
      <header className="mb-5 flex items-center justify-between gap-3">
        <button type="button" onClick={onArreter} className="btn btn-ghost px-3 py-1.5 text-xs">
          ← إنهاء الجولة
        </button>
        <p className="text-sm font-bold text-mute">
          {nb(numero)} من {nb(TAILLE_JOUR)} · الدرجة {NOM_MARCHE[vue.adaptatif.niveau]}
        </p>
      </header>

      <div className="h-1.5 overflow-hidden rounded-full bg-sage/40" aria-hidden="true">
        <div
          className="h-full rounded-full bg-forest transition-[width]"
          style={{ width: `${((numero - 1) / TAILLE_JOUR) * 100}%` }}
        />
      </div>

      <div className="card mt-6 p-6">
        <div className="mb-4 flex items-center gap-2">
          {item.def ? (
            <span className="chip border-gold/50 bg-gold-soft/40 text-[10px] font-bold text-forest-deep">
              تعريف
            </span>
          ) : (
            <span className="chip border-line bg-paper text-[10px] font-bold text-mute">
              {item.n === 1 ? 'سهل' : item.n === 3 ? 'صعب' : 'متوسط'}
            </span>
          )}
        </div>
        <div key={item.id}>
          <ChoixUnique
            qcm={qcm}
            source="exercice"
            onPremiereTentative={(juste) => {
              setErreurPremierEssai(!juste);
              const t = appliquerReponse(vue.adaptatif, item, juste);
              setEvenement(t.evenement);
              setInviter(t.inviterCours);
              onReponse(juste);
            }}
            onValide={() => {
              onItemReussi(item.id, erreurPremierEssai ? 1 : 0);
              setRepondu(true);
            }}
          />
        </div>

        {evenement === 'montee' && (
          <p className="mt-4 rounded-2xl border border-sage bg-sage-soft/60 p-3 text-sm font-bold text-forest-deep">
            ↑ ارتقيت درجة على السلّم. الأسئلة التالية من الدرجة {NOM_MARCHE[vue.adaptatif.niveau]}.
          </p>
        )}
        {(evenement === 'descente' || evenement === 'plancher') && (
          <div className="mt-4 rounded-2xl border border-gold-soft bg-gold-soft/40 p-3.5">
            <p className="text-sm font-bold text-forest-deep">
              {evenement === 'descente' ? '↓ ننزل درجة لتثبيت الأساس — هذا جزء من الصعود، لا سقوط.' : 'خطآن متتاليان على درجة الأساس — الدرس قبل التدريب.'}
            </p>
            {inviter && (
              <button type="button" onClick={onOuvrirCours} className="mt-2 text-sm font-bold text-forest hover:underline">
                افتح درس الوحدة ←
              </button>
            )}
          </div>
        )}

        {repondu && (
          <button
            type="button"
            onClick={() => {
              setRepondu(false);
              setErreurPremierEssai(false);
              setEvenement(null);
              setInviter(false);
              onSuivant();
            }}
            className="btn btn-primary mt-5 w-full"
          >
            {dernier ? 'إنهاء الجولة ←' : 'السؤال التالي ←'}
          </button>
        )}
      </div>
    </div>
  );
}
