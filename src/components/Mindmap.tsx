// الخريطة الذهنية — «كرّاس البطاقات البصرية» المدمج:
// عرض 1 (Hub) : بحث فوري + فلتر سريع (الكل / أحتاج مراجعتها) + 3 مجالات ← وحدات مدمجة ← قائمة مصغّرة.
// عرض 2 (Lecteur) : «1 بطاقة = 1 شاشة» مع 3 تبويبات (الزبدة / فخّ الباك / اختبر نفسك).
// كل البطاقات الـ 58 وصورها وملخصاتها محفوظة 100% دون تحميلها كلها في نفس اللحظة.

import { useMemo, useState } from 'react';
import type { Etat } from '../types';
import { DOMAINES, UNITE_PAR_ID } from '../data/programme';
import type { ItemChemin } from '../data/programme';
import {
  MINDMAP_INFOGRAPHIES,
  infographiesMindmapParUnite,
  type InfographieMindmap,
} from '../data/mindmapInfographies';
import { itemVerrouille, leconsUniteFaites } from '../utils/moteur';
import { nb } from '../utils/dates';
import {
  compterARevoir,
  compterMaitrisees,
  enregistrerStatutCarte,
  filtrerCartesARevoir,
  filtrerCartesRecherche,
  lireProgressionCartes,
  type ProgressionCartesVisuelles,
  type StatutCarteVisuelle,
} from '../utils/visualCardsProgress';
import FocusShell from './FocusShell';
import UnitCardsMiniList from './mindmap/UnitCardsMiniList';
import VisualCardReader from './mindmap/VisualCardReader';
import { IcoRecherche } from './Icones';

interface Props {
  etat: Etat;
  onFermer: () => void;
  onOuvrirItem: (item: ItemChemin) => void;
}

type FiltreRapide = 'all' | 'review';

interface SessionLecteur {
  cartes: InfographieMindmap[];
  index: number;
  titreContexte: string;
}

export default function Mindmap({ etat, onFermer, onOuvrirItem }: Props) {
  const [progression, setProgression] = useState<ProgressionCartesVisuelles>(() =>
    lireProgressionCartes(),
  );
  const [domaineActifId, setDomaineActifId] = useState<string>(() => {
    const uCourante = DOMAINES.flatMap((d) => d.unites).find((uid) => {
      const u = UNITE_PAR_ID[uid];
      const faites = leconsUniteFaites(etat, uid);
      const verrouillee = itemVerrouille(etat, { type: 'lecon', id: u.lessonIds[0] });
      return !verrouillee && faites < u.lessonIds.length;
    });
    if (uCourante && UNITE_PAR_ID[uCourante]) {
      return UNITE_PAR_ID[uCourante].domaineId;
    }
    return DOMAINES[0].id;
  });
  const [uniteOuverteId, setUniteOuverteId] = useState<string | null>(null);
  const [recherche, setRecherche] = useState('');
  const [filtre, setFiltre] = useState<FiltreRapide>('all');
  const [sessionLecteur, setSessionLecteur] = useState<SessionLecteur | null>(null);

  const numeroUniteParId = useMemo(
    () =>
      Object.fromEntries(Object.entries(UNITE_PAR_ID).map(([id, u]) => [id, u.numero])),
    [],
  );

  const nbARevoirTotal = useMemo(
    () => compterARevoir(progression, MINDMAP_INFOGRAPHIES),
    [progression],
  );

  const cartesRecherche = useMemo(
    () => filtrerCartesRecherche(MINDMAP_INFOGRAPHIES, recherche, numeroUniteParId),
    [recherche, numeroUniteParId],
  );

  const cartesARevoir = useMemo(
    () => filtrerCartesARevoir(progression, MINDMAP_INFOGRAPHIES),
    [progression],
  );

  const domaineActif = DOMAINES.find((d) => d.id === domaineActifId) ?? DOMAINES[0];

  function evaluerCarte(cardId: string, status: StatutCarteVisuelle) {
    const maj = enregistrerStatutCarte(cardId, status);
    setProgression(maj);
  }

  function ouvrirLecteur(
    cartes: InfographieMindmap[],
    carteSelectionnee: InfographieMindmap,
    titreContexte: string,
  ) {
    const idx = Math.max(
      0,
      cartes.findIndex((c) => c.id === carteSelectionnee.id),
    );
    setSessionLecteur({ cartes, index: idx, titreContexte });
  }

  function ouvrirLecon(lessonId: string) {
    onOuvrirItem({ type: 'lecon', id: lessonId });
  }

  const filtreEffectif: FiltreRapide = filtre === 'review' && nbARevoirTotal === 0 ? 'all' : filtre;
  const modeRecherche = recherche.trim().length > 0;

  return (
    <FocusShell
      testId="mindmap-shell"
      titre={sessionLecteur ? sessionLecteur.titreContexte : 'الخريطة الذهنية'}
      onQuitter={sessionLecteur ? () => setSessionLecteur(null) : onFermer}
      labelQuitter={sessionLecteur ? 'العودة إلى قائمة البطاقات' : 'إغلاق والعودة'}
      maxWidthClass="max-w-2xl"
    >
      {sessionLecteur ? (
        <VisualCardReader
          cartes={sessionLecteur.cartes}
          indexActif={sessionLecteur.index}
          titreContexte={sessionLecteur.titreContexte}
          progression={progression}
          onChangerIndex={(index) =>
            setSessionLecteur((prev) => (prev ? { ...prev, index } : null))
          }
          onRetour={() => setSessionLecteur(null)}
          onEvaluer={evaluerCarte}
          onOuvrirLecon={ouvrirLecon}
        />
      ) : (
        <div className="space-y-3.5 pb-6" data-testid="mindmap-hub">
          {/* رأس هادئ: شريط بحث فوري + فلتر سريع (حبتان فقط) */}
          <div className="space-y-2.5">
            <label className="relative block">
              <span className="sr-only">ابحث في البطاقات البصرية</span>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-3 top-1/2 block h-4 w-4 -translate-y-1/2 text-mute"
              >
                <IcoRecherche />
              </span>
              <input
                type="search"
                value={recherche}
                onChange={(e) => setRecherche(e.target.value)}
                placeholder="ابحث بدرس أو مصطلح أو وحدة (مثال: الاستنساخ، الغوص، ATP)"
                className="min-h-[44px] w-full rounded-xl border border-line bg-paper py-2 pl-3 pr-9 text-xs font-bold text-ink placeholder:font-medium placeholder:text-mute focus:border-forest focus:outline-none"
              />
            </label>

            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5" role="group" aria-label="تصفية سريعة">
                <button
                  type="button"
                  onClick={() => setFiltre('all')}
                  aria-pressed={filtreEffectif === 'all'}
                  className={`min-h-[34px] rounded-full border px-3 py-1 text-[11px] font-extrabold transition ${
                    filtreEffectif === 'all'
                      ? 'border-forest bg-forest text-paper'
                      : 'border-line bg-paper text-ink hover:bg-sage-soft'
                  }`}
                >
                  الكل ({nb(MINDMAP_INFOGRAPHIES.length)})
                </button>
                <button
                  type="button"
                  disabled={nbARevoirTotal === 0}
                  onClick={() => setFiltre('review')}
                  aria-pressed={filtreEffectif === 'review'}
                  className={`min-h-[34px] rounded-full border px-3 py-1 text-[11px] font-extrabold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                    filtreEffectif === 'review'
                      ? 'border-amber-600 bg-amber-600 text-white'
                      : 'border-honey-line bg-gold-soft/70 text-honey-ink hover:bg-gold-soft'
                  }`}
                >
                  أحتاج مراجعتها ({nb(nbARevoirTotal)})
                </button>
              </div>
              <span className="text-[11px] font-bold text-mute">
                {nb(compterMaitrisees(progression, MINDMAP_INFOGRAPHIES))} مضبوطة
              </span>
            </div>
          </div>

          {/* نتائج البحث الفوري */}
          {modeRecherche ? (
            <section aria-label="نتائج البحث" className="space-y-2">
              <p className="text-xs font-extrabold text-mute">
                نتائج البحث: {nb(cartesRecherche.length)} بطاقة
              </p>
              {cartesRecherche.length === 0 ? (
                <div className="rounded-xl border border-line bg-paper p-5 text-center">
                  <p className="text-xs font-bold text-mute">
                    لا توجد بطاقات مطابقة لـ «{recherche}». جرّب كلمة أخرى.
                  </p>
                </div>
              ) : (
                <UnitCardsMiniList
                  cartes={cartesRecherche}
                  progression={progression}
                  afficherUnite
                  onSelectionnerCarte={(carte) =>
                    ouvrirLecteur(cartesRecherche, carte, `نتائج البحث (${nb(cartesRecherche.length)})`)
                  }
                />
              )}
            </section>
          ) : filtreEffectif === 'review' ? (
            <section aria-label="بطاقات للمراجعة" className="space-y-2">
              <p className="text-xs font-extrabold text-honey-ink">
                بطاقات اخترت مراجعتها لاحقًا ({nb(cartesARevoir.length)})
              </p>
              <UnitCardsMiniList
                cartes={cartesARevoir}
                progression={progression}
                afficherUnite
                onSelectionnerCarte={(carte) =>
                  ouvrirLecteur(cartesARevoir, carte, 'أحتاج مراجعتها')
                }
              />
            </section>
          ) : (
            <>
              {/* 3 تبويبات للمجالات فقط — 3 إلى 5 وحدات ظاهرة على الشاشة */}
              <div
                role="tablist"
                aria-label="المجالات الدراسية"
                className="grid grid-cols-3 gap-1.5 rounded-xl border border-line bg-cream/70 p-1"
              >
                {DOMAINES.map((d, idx) => {
                  const actif = d.id === domaineActif.id;
                  return (
                    <button
                      key={d.id}
                      type="button"
                      role="tab"
                      aria-selected={actif}
                      onClick={() => {
                        setDomaineActifId(d.id);
                        setUniteOuverteId(null);
                      }}
                      className={`min-h-[38px] rounded-lg px-2 py-1.5 text-xs font-extrabold transition ${
                        actif
                          ? 'bg-paper text-forest-deep shadow-sm ring-1 ring-line'
                          : 'text-mute hover:text-ink'
                      }`}
                    >
                      المجال {nb(idx + 1)}
                    </button>
                  );
                })}
              </div>

              <h2 className="font-naskh px-0.5 text-sm font-extrabold leading-snug text-ink">
                {domaineActif.titre}
              </h2>

              {/* بطاقات الوحدات المدمجة (3–5 فقط للمجال النشط) */}
              <ul className="space-y-2.5" data-testid="mindmap-units-list">
                {domaineActif.unites.map((uniteId) => {
                  const unite = UNITE_PAR_ID[uniteId];
                  const cartesUnite = infographiesMindmapParUnite(uniteId);
                  const maitrisees = compterMaitrisees(progression, cartesUnite);
                  const total = cartesUnite.length;
                  const pct = total > 0 ? Math.round((maitrisees / total) * 100) : 0;
                  const ouverte = uniteOuverteId === uniteId;

                  return (
                    <li key={uniteId} className="overflow-hidden rounded-2xl border border-line bg-paper">
                      <button
                        type="button"
                        aria-expanded={ouverte}
                        onClick={() => setUniteOuverteId(ouverte ? null : uniteId)}
                        className="flex min-h-[72px] w-full items-center gap-3 px-3.5 py-3 text-right transition-colors hover:bg-sage-soft/40"
                      >
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sage-soft text-sm font-black text-forest-deep">
                          {nb(unite.numero)}
                        </span>

                        <span className="min-w-0 flex-1 space-y-1">
                          <span className="flex items-center justify-between gap-2">
                            <span className="truncate text-[13px] font-extrabold text-ink">
                              {unite.titre}
                            </span>
                            <span className="shrink-0 text-[11px] font-bold text-mute">
                              {nb(total)} بطاقات
                            </span>
                          </span>

                          <span className="flex items-center gap-2">
                            <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
                              <span
                                className="block h-full rounded-full bg-forest transition-all duration-300"
                                style={{ width: `${pct}%` }}
                              />
                            </span>
                            <span className="tnum shrink-0 text-[10px] font-extrabold text-forest-deep">
                              {nb(maitrisees)} / {nb(total)} مضبوطة
                            </span>
                          </span>
                        </span>

                        <span
                          aria-hidden="true"
                          className={`shrink-0 text-sm font-bold text-mute transition-transform duration-200 ${
                            ouverte ? '-rotate-90 text-forest' : ''
                          }`}
                        >
                          ←
                        </span>
                      </button>

                      {ouverte && (
                        <div className="border-t border-line bg-cream/40 p-2.5">
                          <UnitCardsMiniList
                            cartes={cartesUnite}
                            progression={progression}
                            onSelectionnerCarte={(carte) =>
                              ouvrirLecteur(cartesUnite, carte, `الوحدة ${nb(unite.numero)}: ${unite.titre}`)
                            }
                          />
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </>
          )}

          {/* ملاحظة واحدة هادئة أسفل المركز بدل تكرارها في كل بطاقة */}
          <p className="pt-2 text-center text-[10.5px] font-medium text-mute">
            بطاقات بصرية للمراجعة السريعة — يُعتمد الدرس الرسمي والمنهاج كمرجع أساسي.
          </p>
        </div>
      )}
    </FocusShell>
  );
}
