// مختبر التحرير الموحّد — يجمع أدوات الكتابة الأربع في سلّم تدريجي واضح من 3 مستويات:
// 1) إصلاح الجملة (محرّر الجملة الوزارية بلا فخاخ)
// 2) النصّ الموجّه (تركيب لبنات 20/20 باللمس + باني النص العلمي + استوديو النص العلمي)
// 3) التركيب الحرّ (وضعيات الـ 11 وحدة + جسر التمارين القصوى بالوثائق)

import { useEffect, useState } from 'react';
import { ArrowRight, FileText, Lock, PenLine, Sparkles } from 'lucide-react';
import type { Etat, TexteScientifiqueProgres } from '../types';
import {
  abonnerPassBac,
  demanderPassBac,
  estPassBacActif,
  peutOuvrirExercicesUltimes,
  peutOuvrirSynthesesLibres,
} from '../utils/passBac';
import type { SituationSynthese } from '../data/syntheses';
import {
  chargerRedactionZeroPiegeReussis,
  sauvegarderRedactionZeroPiegeReussis,
} from '../data/methodologie/redactionZeroPiege';
import {
  chargerProgresKitfiPro,
  sauvegarderProgresKitfiPro,
} from '../data/methodologie/kitfiPro';
import {
  chargerBriquesV2Reussis,
  sauvegarderBriquesV2Reussis,
} from '../data/methodologie/briquesReponse';
import { ajouterUnique } from '../data/methodologie/laboReponseLogique';
import {
  chargerModeMoustakchif,
  sauvegarderModeMoustakchif,
  type ModeMoustakchif,
} from '../data/methodologie/moustakchifMethodo';
import { enregistrerReparationFuite } from '../utils/radarFuites';
import AtelierRedactionZeroPiege from './methodologie/AtelierRedactionZeroPiege';
import AtelierStudioTexte from './methodologie/AtelierStudioTexte';
import AtelierBriquesReponse from './methodologie/AtelierBriquesReponse';
import BaniTexteScientifique from './BaniTexteScientifique';
import ChoixSynthese from './ChoixSynthese';

export type PalierRedaction = 'phrase' | 'guide' | 'libre';
type SousModeGuide = 'briques' | 'bani' | 'studio';

interface Props {
  etat: Etat;
  palierInitial?: PalierRedaction;
  uniteInitiale?: string;
  onEnregistrerTexteScientifique: (sujetId: string, progres: TexteScientifiqueProgres) => void;
  onChoisirSynthese: (s: SituationSynthese) => void;
  onOuvrirUltimes: () => void;
  onFermer: () => void;
}

export default function LaboRedaction({
  etat,
  palierInitial = 'guide',
  uniteInitiale,
  onEnregistrerTexteScientifique,
  onChoisirSynthese,
  onOuvrirUltimes,
  onFermer,
}: Props) {
  const [passActif, setPassActif] = useState<boolean>(() => estPassBacActif());
  useEffect(() => abonnerPassBac((e) => setPassActif(e.actif)), []);

  const [palier, setPalierBrut] = useState<PalierRedaction>(() => {
    if (palierInitial === 'libre' && !peutOuvrirSynthesesLibres(estPassBacActif())) {
      return 'guide';
    }
    return palierInitial;
  });
  const setPalier = (cible: PalierRedaction) => {
    if (cible === 'libre' && !peutOuvrirSynthesesLibres(passActif)) {
      demanderPassBac('syntheses_libres');
      return;
    }
    setPalierBrut(cible);
  };
  const [sousGuide, setSousGuide] = useState<SousModeGuide>('bani');
  const [modeMoustakchif, setModeMoustakchif] = useState<ModeMoustakchif>(() =>
    chargerModeMoustakchif(),
  );
  const [reussisZero, setReussisZero] = useState<string[]>(() =>
    chargerRedactionZeroPiegeReussis(),
  );
  const [progresPro, setProgresPro] = useState(() => chargerProgresKitfiPro());
  const [briquesReussis, setBriquesReussis] = useState<string[]>(() =>
    chargerBriquesV2Reussis(),
  );

  // يفتح باني النص العلمي مباشرة على وحدة التلميذ الحالية جاهزًا للحلّ
  if (palier === 'guide' && sousGuide === 'bani') {
    return (
      <BaniTexteScientifique
        etat={etat}
        uniteInitiale={uniteInitiale ?? etat.onboarding?.uniteDepart}
        onEnregistrerProgres={onEnregistrerTexteScientifique}
        onFermer={onFermer}
      />
    );
  }

  if (palier === 'libre') {
    return (
      <div dir="rtl" data-focus-shell="true" className="fixed inset-0 z-[90] overflow-y-auto bg-bg">
        <div className="sticky top-0 z-30 border-b border-line bg-paper/95 px-3 py-2 backdrop-blur">
          <div className="mx-auto flex max-w-3xl items-center justify-between gap-2">
            <button
              type="button"
              onClick={onFermer}
              className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-line bg-cream px-2.5 text-xs font-extrabold text-ink-soft hover:border-forest hover:text-forest"
            >
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
              <span>رجوع</span>
            </button>
            <div className="grid grid-cols-3 gap-1 rounded-xl bg-cream p-0.5 text-[11px] font-extrabold">
              <button
                type="button"
                onClick={() => setPalier('phrase')}
                className="min-h-[34px] rounded-lg px-2 text-ink-soft hover:text-forest"
              >
                1. الجملة
              </button>
              <button
                type="button"
                onClick={() => setPalier('guide')}
                className="min-h-[34px] rounded-lg px-2 text-ink-soft hover:text-forest"
              >
                2. الموجّه
              </button>
              <button
                type="button"
                aria-current="page"
                className="min-h-[34px] rounded-lg bg-forest px-2 text-paper"
              >
                3. الحرّ
              </button>
            </div>
          </div>
        </div>
        <ChoixSynthese
          etat={etat}
          onChoisir={onChoisirSynthese}
          onFermer={() => setPalier('guide')}
        />
      </div>
    );
  }

  return (
    <div
      dir="rtl"
      data-focus-shell="true"
      className="fixed inset-0 z-[90] overflow-y-auto bg-bg pb-16 text-ink"
      data-testid="labo-redaction"
    >
      {/* ترويسة مضغوطة + مبدّل المستويات الثلاثة */}
      <header className="sticky top-0 z-20 border-b border-line bg-paper/95 backdrop-blur">
        <div className="mx-auto max-w-3xl px-3.5 py-2.5 sm:px-5">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={onFermer}
              data-testid="btn-retour-labo-redaction"
              className="inline-flex min-h-[38px] shrink-0 items-center gap-1 rounded-xl border border-line bg-bg px-2.5 text-xs font-extrabold text-ink-soft transition hover:border-forest hover:text-forest"
            >
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
              <span>رجوع</span>
            </button>

            <p className="font-naskh min-w-0 flex-1 truncate whitespace-nowrap [text-wrap:nowrap] text-center text-sm font-black text-ink sm:text-base">
              مختبر التحرير والوثائق
            </p>

            <button
              type="button"
              onClick={() => {
                if (!peutOuvrirExercicesUltimes(passActif)) {
                  demanderPassBac('ultimes');
                  return;
                }
                onOuvrirUltimes();
              }}
              className="inline-flex min-h-[38px] shrink-0 items-center gap-1 rounded-xl border border-forest/30 bg-sage-soft/50 px-2.5 text-[11px] font-extrabold text-forest hover:bg-sage-soft"
            >
              {!peutOuvrirExercicesUltimes(passActif) && (
                <Lock className="h-3 w-3 text-honey-ink" aria-hidden="true" />
              )}
              <span>التمارين القصوى</span>
            </button>
          </div>

          {/* السلّم التدريجي من 3 مستويات: إصلاح الجملة ← النصّ الموجّه ← التركيب الحرّ */}
          <div
            role="tablist"
            aria-label="مستويات مختبر التحرير"
            className="mt-2.5 grid grid-cols-3 gap-1 rounded-2xl border border-line bg-bg p-1"
          >
            {(
              [
                ['phrase', '1. إصلاح الجملة'],
                ['guide', '2. النصّ الموجّه'],
                ['libre', '3. التركيب الحرّ'],
              ] as const
            ).map(([id, label]) => {
              const actif = palier === id;
              const verrouille = id === 'libre' && !peutOuvrirSynthesesLibres(passActif);
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={actif}
                  data-testid={`tab-labo-${id}`}
                  onClick={() => setPalier(id)}
                  className={`inline-flex min-h-[40px] items-center justify-center gap-1 rounded-xl px-2 text-xs font-extrabold whitespace-nowrap transition ${
                    actif ? 'bg-forest text-paper' : 'text-ink-soft hover:text-forest'
                  }`}
                >
                  {verrouille && (
                    <Lock className="h-3 w-3 shrink-0 text-honey-ink" aria-hidden="true" />
                  )}
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl space-y-4 px-3.5 pt-4 sm:px-5">
        {palier === 'phrase' && (
          <AtelierRedactionZeroPiege
            reussis={reussisZero}
            onReussi={(id) => {
              setReussisZero((prev) => {
                const next = ajouterUnique(prev, id);
                sauvegarderRedactionZeroPiegeReussis(next);
                return next;
              });
              enregistrerReparationFuite('formulation_non_scientifique');
            }}
            modeMoustakchif={modeMoustakchif}
            onChangerModeMoustakchif={(m) => {
              setModeMoustakchif(m);
              sauvegarderModeMoustakchif(m);
            }}
            onEtapeSuivante={() => setPalier('guide')}
          />
        )}

        {palier === 'guide' && (
          <div className="space-y-4">
            {/* اختيار أداة النصّ الموجّه: تركيب اللبنات باللمس · استوديو النص · باني النص الكامل */}
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setSousGuide('briques')}
                aria-pressed={sousGuide === 'briques'}
                className={`flex min-h-[46px] flex-col items-center justify-center rounded-2xl border px-2 py-2 text-center transition ${
                  sousGuide === 'briques'
                    ? 'border-forest bg-sage-soft/60 text-forest'
                    : 'border-line bg-paper text-ink-soft hover:border-forest/40'
                }`}
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span className="mt-0.5 text-[11px] font-extrabold">لبنات باللمس</span>
              </button>

              <button
                type="button"
                onClick={() => setSousGuide('studio')}
                aria-pressed={sousGuide === 'studio'}
                className={`flex min-h-[46px] flex-col items-center justify-center rounded-2xl border px-2 py-2 text-center transition ${
                  sousGuide === 'studio'
                    ? 'border-forest bg-sage-soft/60 text-forest'
                    : 'border-line bg-paper text-ink-soft hover:border-forest/40'
                }`}
              >
                <PenLine className="h-4 w-4" aria-hidden="true" />
                <span className="mt-0.5 text-[11px] font-extrabold">استوديو النص</span>
              </button>

              <button
                type="button"
                onClick={() => setSousGuide('bani')}
                className="flex min-h-[46px] flex-col items-center justify-center rounded-2xl border border-line bg-paper px-2 py-2 text-center text-ink-soft transition hover:border-forest hover:text-forest"
              >
                <FileText className="h-4 w-4" aria-hidden="true" />
                <span className="mt-0.5 text-[11px] font-extrabold">باني النص (5ن)</span>
              </button>
            </div>

            {sousGuide === 'briques' && (
              <AtelierBriquesReponse
                reussis={briquesReussis}
                onReussi={(id) => {
                  setBriquesReussis((prev) => {
                    const next = ajouterUnique(prev, id);
                    sauvegarderBriquesV2Reussis(next);
                    return next;
                  });
                }}
                onAllerBelt1={() => setPalier('phrase')}
                onAllerBelt3={() => setPalier('libre')}
              />
            )}

            {sousGuide === 'studio' && (
              <AtelierStudioTexte
                reussis={progresPro.studioTextesReussis}
                onReussi={(id) => {
                  setProgresPro((prev) => {
                    const next = {
                      ...prev,
                      studioTextesReussis: ajouterUnique(prev.studioTextesReussis, id),
                    };
                    sauvegarderProgresKitfiPro(next);
                    return next;
                  });
                  enregistrerReparationFuite('lacunes_texte_scientifique');
                }}
                onEtapeSuivante={() => setPalier('libre')}
                modeMoustakchif={modeMoustakchif}
                onChangerModeMoustakchif={(m) => {
                  setModeMoustakchif(m);
                  sauvegarderModeMoustakchif(m);
                }}
              />
            )}
          </div>
        )}
      </main>
    </div>
  );
}
