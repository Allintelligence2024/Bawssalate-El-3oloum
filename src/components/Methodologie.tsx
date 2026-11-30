// منهجية البوصلة (مختبر الإجابة) — 3 ورشات تفاعلية منظّمة تغطّي كل الوحدات الـ 11
// يحافظ على فتح «مختبر الفضول» (Boussole) عند الدخول بدون modeInitial='niveaux'.
import { useState } from 'react';
import Boussole from './Boussole';
import { IcoMethodologieBoussole, IcoRetour } from './Icones';
import AtelierVerbes from './methodologie/AtelierVerbes';
import AtelierDocuments from './methodologie/AtelierDocuments';
import AtelierCorrecteur from './methodologie/AtelierCorrecteur';
import {
  CAS_DOCUMENTS,
  COPIES_CORRECTEUR,
  DEFIS_VERBES,
  type CasDocument,
  type CopieCorrecteur,
} from '../data/methodologie/laboReponse';
import {
  ajouterUnique,
  calculerStatsLabo,
  chargerProgresLabo,
  sauvegarderProgresLabo,
  type ProgresLaboReponse,
} from '../data/methodologie/laboReponseLogique';
import { nb } from '../utils/dates';
import type { Qualite } from '../utils/srs';
import type { BoussoleAttemptEvent } from '../types/boussoleBridge';

interface Props {
  onFermer: () => void;
  /** 'boussole' = مختبر الفضول، 'niveaux' = الدخول المباشر إلى «منهجية البوصلة» */
  modeInitial?: 'boussole' | 'niveaux';
  /** عندما تُعرض كصفحة رئيسية مستقلة داخل التبويب الرئيسي «منهجية البوصلة» */
  enPagePrincipale?: boolean;
  onOuvrirMourchid?: () => void;
  onResultatKafaa?: (
    key: string,
    qualite: Qualite,
    meta: { verbe: string; exercice: string; erreur: string },
  ) => void;
  onCarnetFaute?: (f: { contexte: string; enonce: string; donne: string; diagnostic: string }) => void;
  onOuvrirSynthese?: (exo: {
    uniteId: string;
    sujet: string;
    question: string;
    modele: string[];
    pieges: string[];
    diagnostic: { id: string; ar: string };
  }) => void;
  onBoussoleEvent?: (evt: BoussoleAttemptEvent) => void;
  onOuvrirBriques?: () => void;
  onOuvrirUltimes?: () => void;
}

type VueLabo = 'boussole' | 'hub' | 'verbes' | 'documents' | 'correcteur';

export default function Methodologie({
  onFermer,
  modeInitial = 'boussole',
  enPagePrincipale = false,
  onResultatKafaa,
  onCarnetFaute,
  onBoussoleEvent,
  onOuvrirUltimes,
}: Props) {
  const [vue, setVue] = useState<VueLabo>(modeInitial === 'niveaux' ? 'hub' : 'boussole');
  const [progres, setProgres] = useState<ProgresLaboReponse>(() => chargerProgresLabo());

  function majProgres(modif: (prev: ProgresLaboReponse) => ProgresLaboReponse) {
    setProgres((prev) => {
      const suivant = modif(prev);
      sauvegarderProgresLabo(suivant);
      return suivant;
    });
  }

  function handleVerbeReussi(id: string, sansErreur: boolean) {
    majProgres((p) => ({ ...p, verbesReussis: ajouterUnique(p.verbesReussis, id) }));
    onResultatKafaa?.(`labo-verbe-${id}`, sansErreur ? 5 : 4, {
      verbe: 'فكّ التعليمة',
      exercice: 'فكّ التعليمة',
      erreur: 'الخلط بين أفعال التعليمة المتقاربة',
    });
  }

  function handleDocumentTermine(cas: CasDocument, erreursTotales: number) {
    majProgres((p) => ({ ...p, documentsFaits: ajouterUnique(p.documentsFaits, cas.id) }));
    onResultatKafaa?.(`labo-${cas.uniteId}-${cas.id}`, erreursTotales === 0 ? 5 : 4, {
      verbe: cas.verbe,
      exercice: cas.titre,
      erreur: cas.erreurFrequente,
    });
  }

  function handleCopieTerminee(copie: CopieCorrecteur, fauxPositifs: number) {
    majProgres((p) => ({ ...p, copiesFaites: ajouterUnique(p.copiesFaites, copie.id) }));
    onResultatKafaa?.(`labo-copie-${copie.uniteId}-${copie.id}`, fauxPositifs === 0 ? 5 : 4, {
      verbe: 'عين المصحّح',
      exercice: copie.titre,
      erreur: copie.leconCle,
    });
  }

  // مسار «مختبر الفضول التفاعلي» (22 تجربة تفاعلية) — يبقى محفوظًا كما هو
  if (vue === 'boussole') {
    return (
      <Boussole
        onFermer={onFermer}
        onAteliers={() => setVue('hub')}
        onUltimes={onOuvrirUltimes}
        onBoussoleEvent={onBoussoleEvent}
      />
    );
  }

  const stats = calculerStatsLabo(progres);
  const pctGlobal = stats.totalGlobal > 0 ? Math.round((stats.totalFaits / stats.totalGlobal) * 100) : 0;

  const contenu = (
    <>
      {/* ترويسة الصفحة الرئيسية «منهجية البوصلة» داخل هيكل التطبيق */}
      {enPagePrincipale && (
        <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span
              className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-forest/25 bg-sage-soft text-forest shadow-sm"
              aria-hidden="true"
            >
              <span className="block h-6 w-6">
                <IcoMethodologieBoussole />
              </span>
            </span>
            <div className="min-w-0">
              <p className="oeil">مختبر الإجابة · الوحدات الـ 11</p>
              <h1 className="titre-1 mt-0.5">منهجية البوصلة</h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {vue !== 'hub' && (
              <button
                type="button"
                onClick={() => setVue('hub')}
                className="min-h-[38px] rounded-xl border border-line bg-paper px-3 text-xs font-bold text-ink transition hover:border-forest"
              >
                → الرئيسية
              </button>
            )}
            <div className="tnum text-left text-xs font-extrabold text-forest">
              {nb(stats.totalFaits)} / {nb(stats.totalGlobal)}
            </div>
          </div>
        </header>
      )}

      {/* شريط التبديل بين الورشات الثلاث */}
      <nav
        aria-label="ورشات منهجية البوصلة"
        className="mb-5 grid grid-cols-3 gap-1.5 rounded-2xl border border-line bg-paper p-1.5"
      >
        {[
          { id: 'verbes' as const, titre: 'فكّ التعليمة', compte: `${nb(stats.verbesFaits)}/${nb(stats.verbesTotal)}` },
          { id: 'documents' as const, titre: 'مختبر الوثائق', compte: `${nb(stats.documentsFaits)}/${nb(stats.documentsTotal)}` },
          { id: 'correcteur' as const, titre: 'عين المصحّح', compte: `${nb(stats.copiesFaites)}/${nb(stats.copiesTotal)}` },
        ].map((tab) => {
          const actif = vue === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setVue(tab.id)}
              aria-current={actif ? 'page' : undefined}
              className={`min-h-[44px] rounded-xl px-2 py-2 text-center transition ${
                actif
                  ? 'bg-forest text-on-primary shadow-sm'
                  : 'text-ink-soft hover:bg-sage-soft/50 hover:text-ink'
              }`}
            >
              <span className="block text-xs font-extrabold sm:text-sm">{tab.titre}</span>
              <span className={`tnum block text-[11px] font-bold ${actif ? 'text-on-primary/85' : 'text-mute'}`}>
                {tab.compte}
              </span>
            </button>
          );
        })}
      </nav>

      {/* الشاشة الرئيسية لـ«منهجية البوصلة» */}
      {vue === 'hub' && (
        <div className="space-y-5">
          <section className="carte border-forest/30 bg-sage-soft/35 p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-mute">
              <span>مختبر الإجابة · 11 وحدة كاملة</span>
              <span className="tnum font-extrabold text-forest">{nb(pctGlobal)}% مكتمل</span>
            </div>
            <h2 className="titre-1 mt-2">
              تعلّم كيف تفكّ التعليمة، تستغلّ الوثيقة، وتكتب إجابة تحفظ العلامة الكاملة
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">
              ثلاث ورشات واضحة تغطّي الوحدات الإحدى عشرة بوثائق حقيقية: ابدأ بضبط الأفعال العلمية، ثم
              تدرّب على استخراج الدليل وبناء الجواب، واختبر عينك كمصحّح.
            </p>
            <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-paper" aria-hidden="true">
              <div
                className="h-full rounded-full bg-forest transition-all duration-300"
                style={{ width: `${pctGlobal}%` }}
              />
            </div>
          </section>

            {/* بطاقات الورشات الثلاث */}
            <div className="grid gap-4 sm:grid-cols-3">
              <article className="carte flex flex-col justify-between p-5">
                <div>
                  <p className="text-xs font-bold text-mute">
                    <span>الورشة 1</span>
                    <span aria-hidden="true"> · </span>
                    <span className="tnum">{nb(DEFIS_VERBES.length)} تحدّيًا</span>
                  </p>
                  <h3 className="font-naskh mt-1.5 text-lg font-extrabold text-ink">فكّ التعليمة</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                    تدرّب بسرعة على التمييز بين الأفعال المتقاربة (حلّل ≠ فسّر، استخرج ≠ حدّد،
                    قارن ≠ استنتج) مع دليل فوارق في سطر واحد.
                  </p>
                </div>
                <div className="mt-5 space-y-2.5">
                  <p className="tnum text-xs font-extrabold text-forest">
                    متقَن: {nb(stats.verbesFaits)} / {nb(stats.verbesTotal)}
                  </p>
                  <button
                    type="button"
                    onClick={() => setVue('verbes')}
                    className="btn btn-primary min-h-[44px] w-full text-sm"
                  >
                    ابدأ فكّ التعليمة
                  </button>
                </div>
              </article>

              <article className="carte flex flex-col justify-between p-5">
                <div>
                  <p className="text-xs font-bold text-mute">
                    <span>الورشة 2</span>
                    <span aria-hidden="true"> · </span>
                    <span className="tnum">{nb(CAS_DOCUMENTS.length)} وثيقة</span>
                  </p>
                  <h3 className="font-naskh mt-1.5 text-lg font-extrabold text-ink">
                    مختبر الوثائق وبناء الجواب
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                    افحص وثائق ورسومًا ومنحنيات حقيقية من كل الوحدات، تحقّق من الدليل، ثم ركّب
                    جوابًا نموذجيًا بالفراغات مع شبكة التنقيط.
                  </p>
                </div>
                <div className="mt-5 space-y-2.5">
                  <p className="tnum text-xs font-extrabold text-forest">
                    مُنجَز: {nb(stats.documentsFaits)} / {nb(stats.documentsTotal)}
                  </p>
                  <button
                    type="button"
                    onClick={() => setVue('documents')}
                    className="btn btn-primary min-h-[44px] w-full text-sm"
                  >
                    افتح مختبر الوثائق
                  </button>
                </div>
              </article>

              <article className="carte flex flex-col justify-between p-5">
                <div>
                  <p className="text-xs font-bold text-mute">
                    <span>الورشة 3</span>
                    <span aria-hidden="true"> · </span>
                    <span className="tnum">{nb(COPIES_CORRECTEUR.length)} نسخ</span>
                  </p>
                  <h3 className="font-naskh mt-1.5 text-lg font-extrabold text-ink">عين المصحّح</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                    ضع نفسك مكان المصحّح واصطد الأخطاء الأربعة التي تضيّع النقاط (حشو بلا أرقام،
                    إسقاط درس، لغة عاطفية، استنتاج متسرّع).
                  </p>
                </div>
                <div className="mt-5 space-y-2.5">
                  <p className="tnum text-xs font-extrabold text-forest">
                    مُصحَّح: {nb(stats.copiesFaites)} / {nb(stats.copiesTotal)}
                  </p>
                  <button
                    type="button"
                    onClick={() => setVue('correcteur')}
                    className="btn btn-primary min-h-[44px] w-full text-sm"
                  >
                    ادخل عين المصحّح
                  </button>
                </div>
              </article>
            </div>
          </div>
        )}

        {vue === 'verbes' && (
          <AtelierVerbes
            verbesReussis={progres.verbesReussis}
            onVerbeReussi={handleVerbeReussi}
            onRetourHub={() => setVue('hub')}
            onAllerDocuments={() => setVue('documents')}
          />
        )}

        {vue === 'documents' && (
          <AtelierDocuments
            documentsFaits={progres.documentsFaits}
            onDocumentTermine={handleDocumentTermine}
            onFauteCarnet={onCarnetFaute}
          />
        )}

      {vue === 'correcteur' && (
        <AtelierCorrecteur
          copiesFaites={progres.copiesFaites}
          onCopieTerminee={handleCopieTerminee}
          onFauteCarnet={onCarnetFaute}
        />
      )}
    </>
  );

  if (enPagePrincipale) {
    return (
      <div dir="rtl" className="mx-auto max-w-4xl px-4 pb-28 pt-5 sm:px-6 lg:pb-12">
        {contenu}
      </div>
    );
  }

  return (
    <div dir="rtl" className="min-h-dvh bg-bg pb-20 text-ink">
      {/* شريط علوي موحّد عند الفتح المستقل */}
      <header className="sticky top-0 z-20 border-b border-line bg-paper/95 backdrop-blur">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-3">
          <button
            type="button"
            onClick={() => (vue === 'hub' ? onFermer() : setVue('hub'))}
            aria-label={vue === 'hub' ? 'رجوع' : 'العودة إلى منهجية البوصلة'}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-line bg-paper text-ink transition hover:border-forest"
          >
            <IcoRetour />
          </button>

          <div className="flex min-w-0 flex-1 items-center gap-2.5">
            <span
              className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-forest/25 bg-sage-soft text-forest"
              aria-hidden="true"
            >
              <span className="block h-5 w-5">
                <IcoMethodologieBoussole />
              </span>
            </span>
            <div className="min-w-0">
              <p className="oeil">مختبر الإجابة · 11 وحدة</p>
              <h1 className="font-naskh truncate text-lg font-extrabold text-ink sm:text-xl">
                منهجية البوصلة
              </h1>
            </div>
          </div>

          <div className="tnum shrink-0 text-left text-xs font-extrabold text-forest">
            {nb(stats.totalFaits)} / {nb(stats.totalGlobal)}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 pt-5 sm:px-6">{contenu}</main>
    </div>
  );
}
