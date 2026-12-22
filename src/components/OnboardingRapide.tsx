// src/components/OnboardingRapide.tsx
// إعداد البداية السريع (30 ثانية) لتلاميذ الباك المنضمّين في منتصف السنة (ديسمبر / فيفري / أفريل):
// تصميم مدمج على 390×844 عبر تبويبات الفصول + شبكة عمودين بحيث يبقى زرّ «التالي» مرئيًّا دون تمرير طويل.

import { useEffect, useRef, useState } from 'react';
import { BookOpen, Compass, FileText, Sparkles, Zap } from 'lucide-react';
import { UNITES } from '../data/programme';
import type { ObstaclePrincipal, OnboardingProfile } from '../types';
import { nb } from '../utils/dates';
import { uniteDeLaClasse } from '../utils/moteur';
import { sonClic } from '../utils/son';
import { BdiLtr } from './BdiLtr';

interface Props {
  onTerminer: (profil: OnboardingProfile, lancerSprint: boolean) => void;
  onIgnorer: () => void;
}

const OBSTACLES: Array<{
  id: ObstaclePrincipal;
  titre: string;
  sousTitre: string;
  icone: typeof Zap;
}> = [
  {
    id: 'methodologie',
    titre: 'فاهم الدرس بصح نخسر النقاط في المنهجية والوثائق',
    sousTitre: 'أفعال التعليمة (حلّل ≠ فسّر)، المهمة المركّبة، وقراءة المنحنيات.',
    icone: Compass,
  },
  {
    id: 'redaction',
    titre: 'نتجمّد أمام النص العلمي والتحرير على الورقة المزدوجة',
    sousTitre: 'نقص الكلمات المفتاحية أو نسيان طرح المشكل والخاتمة في التمرين الأول.',
    icone: FileText,
  },
  {
    id: 'oubli',
    titre: 'نتفرّج فيديوهات بزاف ومنبعد ننسى نهار الفرض',
    sousTitre: 'تثبيت المعارف بالاسترجاع النشط وكسر وهم الفهم السريع.',
    icone: BookOpen,
  },
];

const GROUPES_TRIMESTRES = [
  { id: 't1', tabLabel: 'الفصل 1', label: 'البروتينات والإنزيمات', ids: ['u1', 'u2', 'u3'] },
  { id: 't2', tabLabel: 'الفصل 2', label: 'المناعة، الأعصاب، والطاقة', ids: ['u4', 'u5', 'u6', 'u7'] },
  { id: 't3', tabLabel: 'الفصل 3', label: 'الجيولوجيا والتكتونية', ids: ['u8', 'u9', 'u10', 'u11'] },
] as const;

function trimestreDeUnite(uid: string): string {
  return GROUPES_TRIMESTRES.find((g) => (g.ids as readonly string[]).includes(uid))?.id ?? 't1';
}

export default function OnboardingRapide({ onTerminer, onIgnorer }: Props) {
  const uniteDefaut = uniteDeLaClasse() ?? 'u3';
  const [etape, setEtape] = useState<1 | 2>(1);
  const [uniteDepart, setUniteDepart] = useState<string>(uniteDefaut);
  const [trimestreActif, setTrimestreActif] = useState<string>(() => trimestreDeUnite(uniteDefaut));
  const [obstacle, setObstacle] = useState<ObstaclePrincipal>('methodologie');
  const conteneurRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = conteneurRef.current;
    if (el && typeof el.scrollTo === 'function') {
      el.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [etape]);

  function valider(lancerSprint: boolean) {
    sonClic();
    onTerminer(
      {
        termine: true,
        uniteDepart,
        obstaclePrincipal: obstacle,
        dateConfig: new Date().toISOString(),
      },
      lancerSprint,
    );
  }

  const groupeActif =
    GROUPES_TRIMESTRES.find((g) => g.id === trimestreActif) ?? GROUPES_TRIMESTRES[0];

  return (
    <div
      ref={conteneurRef}
      dir="rtl"
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-titre"
      data-testid="onboarding-rapide"
      className="fixed inset-0 z-50 overflow-y-auto studio-modal-backdrop"
    >
      <div className="mx-auto flex min-h-dvh w-full max-w-xl flex-col justify-center px-4 py-4 sm:py-8">
        <div className="mb-3 flex items-center justify-between gap-2">
          <p className="oeil">إعداد سريع · 30 ثانية · بلا حساب</p>
          <button
            type="button"
            data-testid="onboarding-skip"
            onClick={() => {
              sonClic();
              onIgnorer();
            }}
            className="min-h-[40px] rounded-xl px-3 text-xs font-extrabold text-mute hover:text-ink"
          >
            تخطّي الآن
          </button>
        </div>

        {/* مؤشّر الخطوتين */}
        <div className="mb-4 grid grid-cols-2 gap-2" aria-hidden="true">
          <span className="h-1.5 rounded-full bg-forest" />
          <span className={`h-1.5 rounded-full ${etape === 2 ? 'bg-forest' : 'bg-line'}`} />
        </div>

        {etape === 1 && (
          <section className="carte p-4 sm:p-6">
            <h1 id="onboarding-titre" className="font-naskh text-xl font-black leading-snug text-ink sm:text-2xl">
              وين راك واصل في الليسي درك؟
            </h1>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-soft sm:text-sm">
              اختر وحدتك الحالية باش نوجّهلك التمارين والنصوص عليها مباشرة — ما نرجّعوكش للدرس
              الأول تاع سبتمبر وما نقولولكش «راك روطار».
            </p>

            {/* تبويبات الفصول المدمجة (3 فصول ← شبكة عمودين مضغوطة بلا تمرير طويل) */}
            <div
              role="tablist"
              aria-label="فصول السنة الدراسية"
              className="mt-3.5 grid grid-cols-3 gap-1.5 rounded-2xl border border-line bg-cream/70 p-1"
            >
              {GROUPES_TRIMESTRES.map((grp) => {
                const actif = grp.id === groupeActif.id;
                return (
                  <button
                    key={grp.id}
                    type="button"
                    role="tab"
                    aria-selected={actif}
                    data-testid={`onboarding-trimester-${grp.id}`}
                    onClick={() => {
                      sonClic();
                      setTrimestreActif(grp.id);
                    }}
                    className={`min-h-[36px] whitespace-nowrap rounded-xl px-2 text-xs font-extrabold transition ${
                      actif
                        ? 'bg-[#047857] text-white shadow-xs'
                        : 'text-mute hover:text-ink'
                    }`}
                  >
                    {grp.tabLabel}
                  </button>
                );
              })}
            </div>

            <p className="mt-2.5 text-[11px] font-extrabold text-mute">{groupeActif.label}</p>

            <div className="mt-2 grid grid-cols-2 gap-2">
              {groupeActif.ids.map((uid) => {
                const u = UNITES.find((x) => x.id === uid);
                if (!u) return null;
                const actif = uniteDepart === u.id;
                return (
                  <button
                    key={u.id}
                    type="button"
                    data-testid={`onboarding-unit-${u.id}`}
                    aria-pressed={actif}
                    onClick={() => {
                      sonClic();
                      setUniteDepart(u.id);
                    }}
                    className={`min-h-[56px] rounded-xl border px-3 py-2 text-right text-xs transition-colors ${
                      actif
                        ? 'border-forest bg-sage-soft/60 font-extrabold text-forest-deep'
                        : 'border-line bg-paper font-semibold text-ink hover:border-forest/45'
                    }`}
                  >
                    <span className="tnum block text-[10.5px] font-bold text-forest">
                      الوحدة <BdiLtr>{nb(u.numero)}</BdiLtr>
                    </span>
                    <span className="mt-0.5 line-clamp-2 block leading-snug">{u.titre}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              data-testid="onboarding-next"
              onClick={() => {
                sonClic();
                setEtape(2);
              }}
              className="btn btn-primary mt-4 min-h-[48px] w-full text-sm"
            >
              التالي (سؤال أخير) ←
            </button>
          </section>
        )}

        {etape === 2 && (
          <section className="carte p-4 sm:p-6">
            <h1 id="onboarding-titre" className="font-naskh text-xl font-black leading-snug text-ink sm:text-2xl">
              واش أكثر حاجة تطيّحلك النقاط؟
            </h1>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-soft sm:text-sm">
              أغلب تلاميذ 7/20 فاهمين الدرس مليح — المشكل غالبًا في طريقة استغلال الوثائق أو
              التحرير. اختر عقبتك الأولى:
            </p>

            <div className="mt-3.5 space-y-2.5">
              {OBSTACLES.map((ob) => {
                const Ico = ob.icone;
                const actif = obstacle === ob.id;
                return (
                  <button
                    key={ob.id}
                    type="button"
                    data-testid={`onboarding-obstacle-${ob.id}`}
                    aria-pressed={actif}
                    onClick={() => {
                      sonClic();
                      setObstacle(ob.id);
                    }}
                    className={`flex min-h-[60px] w-full items-start gap-3 rounded-2xl border p-3 text-right transition-colors ${
                      actif
                        ? 'border-forest bg-sage-soft/55 text-forest-deep'
                        : 'border-line bg-paper text-ink hover:border-forest/45'
                    }`}
                  >
                    <span
                      className={`mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl ${
                        actif ? 'bg-forest text-paper' : 'bg-sage-soft text-forest'
                      }`}
                      aria-hidden="true"
                    >
                      <Ico className="h-4.5 w-4.5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-extrabold leading-snug">{ob.titre}</span>
                      <span className="mt-0.5 block text-xs leading-relaxed text-ink-soft">
                        {ob.sousTitre}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-5 space-y-2">
              {(() => {
                const u = UNITES.find((x) => x.id === uniteDepart);
                const numU = u ? `الوحدة ${nb(u.numero)}` : 'وحدتك';
                return (
                  <button
                    type="button"
                    data-testid="onboarding-start-sprint"
                    onClick={() => valider(true)}
                    className="btn btn-primary inline-flex min-h-[48px] w-full items-center justify-center gap-2 text-sm"
                  >
                    <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>
                      {obstacle === 'oubli' ? (
                        `ابدأ فحص كسر وهم اليوتيوب (${numU} · 5 د) ←`
                      ) : obstacle === 'redaction' ? (
                        `ابدأ باني النص العلمي (${numU} · 5 ن) ←`
                      ) : (
                        <>
                          ابدأ سبرينت الورقة السريع (<BdiLtr>+1.25</BdiLtr> ن في دقيقتين) ←
                        </>
                      )}
                    </span>
                  </button>
                );
              })()}
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setEtape(1)}
                  className="btn btn-secondary min-h-[44px] px-4 text-xs"
                >
                  رجوع
                </button>
                <button
                  type="button"
                  data-testid="onboarding-enter-home"
                  onClick={() => valider(false)}
                  className="btn btn-secondary min-h-[44px] flex-1 text-xs"
                >
                  ادخل مباشرة إلى الرئيسية
                </button>
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
