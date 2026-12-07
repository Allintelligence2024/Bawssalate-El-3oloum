// الخريطة الذهنية — المفتاح البصري للبرنامج كاملًا (كان al_miftah_v7_mindmap.html
// ملفًا مستقلًا فأُعيد بناؤه هنا كصفحة داخل التطبيق: 3 مجالات → 11 وحدة → 55 درسًا).
// نفس فلسفة مساري: الدرس المقفل يُرى بوضوح لتعرف الطريق، ومع البطاقات المصوّرة بالإنفوغرافيك
// يمكنك مراجعة الخلاصة والمقارنة البصرية قبل فتح التفاعل.

import { useEffect, useState } from 'react';
import type { Etat, Unite } from '../types';
import { DOMAINES, titreLecon, UNITE_PAR_ID } from '../data/programme';
import type { ItemChemin } from '../data/programme';
import {
  MINDMAP_INFOGRAPHIES,
  infographieMindmapDe,
  infographiesMindmapParUnite,
} from '../data/mindmapInfographies';
import { itemFait, leconsUniteFaites } from '../utils/moteur';
import { nb } from '../utils/dates';
import { ACCENTS } from '../utils/accents';
import CarteMindmapLecon from './CarteMindmapLecon';
import { IcoCarte, IcoPont, IcoRetour, IcoVerifie } from './Icones';
import MascotteKunz from './MascotteKunz';

interface Props {
  etat: Etat;
  onFermer: () => void;
  onOuvrirItem: (item: ItemChemin) => void;
  onBasculerFavori?: (lessonId: string) => void;
}

/** أيقونة ثقل البكالوريا — نقطتان حتى 5، بلا نسبة مئوية (قاعدة عدم التوتّر). */
function PoidsBac({ poids }: { poids: number }) {
  return (
    <span
      className="flex shrink-0 items-center gap-0.5"
      title={`ثقل الوحدة في البكالوريا: ${nb(poids)} من 5`}
      aria-label={`ثقل الوحدة في البكالوريا: ${nb(poids)} من 5`}
    >
      {[1, 2, 3, 4, 5].map((k) => (
        <span
          key={k}
          className={`h-1.5 w-1.5 rounded-full ${k <= poids ? 'bg-gold' : 'bg-line'}`}
        />
      ))}
    </span>
  );
}

/** بطاقة وحدة واحدة داخل الخريطة — قابلة للفتح والإغلاق. */
function NoeudUnite({
  unite,
  etat,
  ouverte,
  estActuelle,
  onBasculer,
  onOuvrirItem,
  onBasculerFavori,
}: {
  unite: Unite;
  etat: Etat;
  ouverte: boolean;
  estActuelle: boolean;
  onBasculer: () => void;
  onOuvrirItem: (item: ItemChemin) => void;
  onBasculerFavori?: (lessonId: string) => void;
}) {
  const accent = ACCENTS[DOMAINES.find((d) => d.id === unite.domaineId)?.accent ?? 'forest'];
  const jalonFait = itemFait(etat, { type: 'jalon', uniteId: unite.id });
  const uniteActuelle = estActuelle;
  const nbVisuels = infographiesMindmapParUnite(unite.id).length;

  return (
    <li id={`mindmap-unite-${unite.id}`} className="relative">
      {/* وصلة الرسم الشجري */}
      <span aria-hidden className={`absolute top-6 right-0 h-px w-4 ${accent.dot}`} />
      <div
        className={`card overflow-hidden transition-shadow ${uniteActuelle ? 'ring-2 ring-forest/30' : ''}`}
      >
        <button
          type="button"
          onClick={onBasculer}
          aria-expanded={ouverte}
          className="flex w-full items-center gap-3 p-3.5 text-right transition-colors hover:bg-sage-soft/40"
        >
          <span
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl text-sm font-black ${
              jalonFait
                ? 'bg-forest text-paper'
                : uniteActuelle
                  ? 'bg-sage text-forest-deep'
                  : 'bg-line text-mute'
            }`}
          >
            {jalonFait ? (
              <span className="block h-5 w-5">
                <IcoVerifie />
              </span>
            ) : (
              nb(unite.numero)
            )}
          </span>
          <span className="min-w-0 flex-1">
            <span className="flex flex-wrap items-center gap-1.5">
              <span className="truncate font-bold">{unite.titre}</span>
              {nbVisuels > 0 && (
                <span className="shrink-0 rounded-full bg-gold-soft px-2 py-0.5 text-[10px] font-extrabold text-honey-ink">
                  {nb(nbVisuels)} بطاقة بصرية
                </span>
              )}
            </span>
            <span className="mt-0.5 block text-[11px] text-mute">
              {unite.fenetreAr} · {nb(unite.lessonIds.length)} دروس
              {uniteActuelle ? ' · وحدتك الحالية' : ''}
            </span>
          </span>
          <PoidsBac poids={unite.poidsBac} />
          <span
            className={`shrink-0 text-mute transition-transform duration-200 ${ouverte ? '-rotate-90' : ''}`}
            aria-hidden
          >
            ←
          </span>
        </button>

        {ouverte && (
          <div className="border-t border-line bg-paper px-3.5 pb-3.5 pt-3">
            <p className="text-xs font-bold leading-relaxed text-forest-deep">{unite.questionAr}</p>
            <p className="mt-1 text-[11px] leading-relaxed text-mute">{unite.competence}</p>

            {/* دروس الوحدة — كل الدروس والبطاقات البصرية مفتوحة للمراجعة والوصول المباشر */}
            <ul className="mt-3 space-y-2.5">
              {[...(unite.prerequis ?? []), ...unite.lessonIds].map((id) => {
                const item: ItemChemin = { type: 'lecon', id };
                const fait = itemFait(etat, item);
                const info = infographieMindmapDe(id);

                if (info) {
                  return (
                    <li key={id}>
                      <CarteMindmapLecon
                        info={info}
                        fait={fait}
                        verrouille={false}
                        favori={(etat.favoris ?? []).includes(id)}
                        onBasculerFavori={onBasculerFavori ? () => onBasculerFavori(id) : undefined}
                        onOuvrirLecon={() => onOuvrirItem(item)}
                      />
                    </li>
                  );
                }

                return (
                  <li key={id}>
                    <button
                      type="button"
                      onClick={() => onOuvrirItem(item)}
                      className={`flex w-full items-center gap-2.5 rounded-xl border px-3 py-3 text-right text-xs transition-colors ${
                        fait
                          ? 'border-sage bg-sage-soft font-bold text-forest-deep hover:border-forest'
                          : 'border-line bg-paper font-bold hover:border-forest'
                      }`}
                    >
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg ${
                          fait ? 'bg-sage text-forest' : 'bg-sage-soft text-forest'
                        }`}
                      >
                        {fait ? (
                          <span className="block h-4 w-4">
                            <IcoVerifie />
                          </span>
                        ) : (
                          <span aria-hidden className="text-[11px] font-black">
                            ◀
                          </span>
                        )}
                      </span>
                      <span className="min-w-0 flex-1 truncate">{titreLecon(id)}</span>
                      {fait && (
                        <span className="shrink-0 rounded-full bg-sage px-2 py-0.5 text-[10px] font-bold text-forest-deep">
                          منجَز
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}

              {/* جسر الوحدة — مفتوح دائمًا للمراجعة السريعة */}
              <li>
                <button
                  type="button"
                  onClick={() => onOuvrirItem({ type: 'jalon', uniteId: unite.id })}
                  className="flex w-full items-center gap-2.5 rounded-xl border border-gold-soft bg-gold-soft/50 px-3 py-3 text-right text-xs font-bold text-forest-deep transition-colors hover:border-gold"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-gold-soft text-honey-ink">
                    <span className="block h-4 w-4">
                      <IcoPont />
                    </span>
                  </span>
                  <span className="min-w-0 flex-1 truncate">
                    جسر الوحدة {nb(unite.numero)}: أجب عن سؤالها
                  </span>
                  {jalonFait && (
                    <span className="shrink-0 rounded-full bg-sage px-2 py-0.5 text-[10px] font-bold text-forest-deep">
                      منجَز
                    </span>
                  )}
                </button>
              </li>

              {/* دروس الإثراء الاختيارية (متاحة دائماً خارج الطريق الإلزامي) */}
              {(unite.enrichissement ?? []).map((id) => {
                const info = infographieMindmapDe(id);
                if (!info) return null;
                const item: ItemChemin = { type: 'lecon', id };
                return (
                  <li key={id}>
                    <CarteMindmapLecon
                      info={info}
                      fait={itemFait(etat, item)}
                      verrouille={false}
                      favori={(etat.favoris ?? []).includes(id)}
                      onBasculerFavori={onBasculerFavori ? () => onBasculerFavori(id) : undefined}
                      onOuvrirLecon={() => onOuvrirItem(item)}
                    />
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
    </li>
  );
}

export default function Mindmap({ etat, onFermer, onOuvrirItem, onBasculerFavori }: Props) {
  // الأولوية لوحدة التلميذ الحالية في الليسي، وإلا فأول وحدة غير مكتملة
  const uniteDepart =
    etat.onboarding?.uniteDepart && UNITE_PAR_ID[etat.onboarding.uniteDepart]
      ? etat.onboarding.uniteDepart
      : null;
  const uniteCourante =
    uniteDepart ??
    DOMAINES.flatMap((d) => d.unites).find((uid) => {
      const u = UNITE_PAR_ID[uid];
      return leconsUniteFaites(etat, uid) < u.lessonIds.length;
    }) ??
    'u1';
  const [ouverte, setOuverte] = useState<string | null>(uniteCourante);
  const [cibleScroll, setCibleScroll] = useState<string | null>(null);

  useEffect(() => {
    if (!uniteDepart || uniteDepart === 'u1') return;
    const frame = requestAnimationFrame(() => {
      const el = document.getElementById(`mindmap-unite-${uniteDepart}`);
      if (el && typeof el.scrollIntoView === 'function') {
        el.scrollIntoView({ behavior: 'auto', block: 'start' });
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [uniteDepart]);

  useEffect(() => {
    if (!cibleScroll) return;
    const frame = requestAnimationFrame(() => {
      const el = document.getElementById(`carte-mindmap-${cibleScroll}`);
      if (el && typeof el.scrollIntoView === 'function') {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      setCibleScroll(null);
    });
    return () => cancelAnimationFrame(frame);
  }, [ouverte, cibleScroll]);

  function sauterVersInfographie(uniteId: string, lessonId: string) {
    setOuverte(uniteId);
    setCibleScroll(lessonId);
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-cream" dir="rtl">
      <header className="sticky top-0 z-20 border-b border-line bg-paper px-4 pb-3 pt-4">
        <div className="mx-auto flex max-w-3xl items-center gap-3">
          <button
            type="button"
            onClick={onFermer}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cream text-mute transition-colors hover:bg-sage-soft"
            aria-label="رجوع"
          >
            <span className="block h-5 w-5">
              <IcoRetour />
            </span>
          </button>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[11px] text-mute">المفتاح البصري للبرنامج</p>
            <h1 className="truncate text-base font-bold">الخريطة الذهنية</h1>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-sage px-2.5 py-1 text-[11px] font-bold text-forest-deep">
            <span className="block h-3.5 w-3.5 shrink-0">
              <IcoCarte />
            </span>
            خريطة
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 pb-12 pt-4">
        <MascotteKunz
          compact
          message="هذه خريطتنا كاملة! المجال الأخضر للبروتينات، الذهبي للطاقة، والطيني للأرض. استكشف البطاقات البصرية المصوّرة للمقارنة السريعة والمراجعة قبل فتح كل درس."
        />

        {/* شريط انتقال سريع نحو نماذج البطاقات البصرية الثلاثة */}
        <section
          aria-label="نماذج البطاقات البصرية الجاهزة"
          className="mt-4 rounded-2xl border border-honey-line/70 bg-gold-soft/45 p-3.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-extrabold text-honey-ink">
              البطاقات البصرية الجاهزة ({nb(MINDMAP_INFOGRAPHIES.length)} بطاقات)
            </p>
            <span className="text-[11px] font-semibold text-mute">
              اضغط للانتقال مباشرة إلى البطاقة
            </span>
          </div>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {MINDMAP_INFOGRAPHIES.map((info) => {
              const u = UNITE_PAR_ID[info.uniteId];
              return (
                <button
                  key={info.id}
                  type="button"
                  onClick={() => sauterVersInfographie(info.uniteId, info.lessonId)}
                  className="btn-mini border-honey-line bg-paper text-forest-deep hover:bg-sage-soft"
                >
                  <span>{info.titreCourtAr}</span>
                  {u && (
                    <span className="rounded-full bg-gold-soft px-1.5 py-0.5 text-[10px] font-bold text-honey-ink">
                      و{nb(u.numero)}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </section>

        <div className="mt-6 space-y-8">
          {DOMAINES.map((d) => {
            const accent = ACCENTS[d.accent] ?? ACCENTS.forest;
            return (
              <section key={d.id}>
                {/* جذع المجال */}
                <div className={`mb-3 flex items-center gap-3 border-r-4 ${accent.border} pr-3`}>
                  <span className={`h-2.5 w-2.5 rounded-full ${accent.dot}`} />
                  <h2 className="font-naskh text-lg font-bold leading-snug">{d.titre}</h2>
                </div>

                {/* فروع الوحدات */}
                <ul className="mr-2 space-y-3">
                  {d.unites.map((uniteId) => {
                    const u = UNITE_PAR_ID[uniteId];
                    return (
                      <NoeudUnite
                        key={uniteId}
                        unite={u}
                        etat={etat}
                        ouverte={ouverte === uniteId}
                        estActuelle={uniteId === uniteCourante}
                        onBasculer={() => setOuverte(ouverte === uniteId ? null : uniteId)}
                        onOuvrirItem={onOuvrirItem}
                        onBasculerFavori={onBasculerFavori}
                      />
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>
      </main>
    </div>
  );
}
