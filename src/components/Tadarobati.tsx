// Ø§Ù„Ø¨Ø§Ùƒ ÙˆØ§Ù„Ù…Ù†Ù‡Ø¬ÙŠØ© â€” Ø£Ø³ØªÙˆØ¯ÙŠÙˆ Ø§Ù„Ø§Ù…ØªØ­Ø§Ù† Ø§Ù„Ø±Ø³Ù…ÙŠ ÙˆØ§Ù„Ù…Ù†Ù‡Ø¬ÙŠØ© (Official Exam & ONEC Studio):
//   â€¢ Ø´Ø±ÙŠØ· ØªØ¨ÙˆÙŠØ¨ Ù…Ù†Ø²Ù„Ù‚ Ù†Ø¸ÙŠÙ Ø¨ØªØ¨ÙˆÙŠØ¨ÙŠÙ† ÙÙ‚Ø·: Â«Ø§Ù„Ù…Ù†Ù‡Ø¬ÙŠØ©Â» | Â«Ù…ÙˆØ§Ø¶ÙŠØ¹ Ø§Ù„Ø¨Ø§ÙƒÂ» (Ø¨Ù„Ø§ Ø³Ø·Ø± ÙˆØµÙÙŠ Ø²Ø§Ø¦Ø¯)
//   â€¢ Ø§Ù„ØªØ¨ÙˆÙŠØ¨ Ø£ â€” Ø§Ù„Ù…Ù†Ù‡Ø¬ÙŠØ©: Ø´Ø±ÙŠØ· Ø£Ø¯ÙˆØ§Øª Ù…Ø¶ØºÙˆØ· (ÙƒØ±Ø§Ø³ Ø§Ù„Ø¬ÙŠØ¨ 26 ÙØ¹Ù„Ù‹Ø§ + Ù…Ø­Ù„Ù‘Ù„ X-Ray)ØŒ
//     Ø¨Ø·Ø§Ù‚Ø© ØªØ´Ø®ÙŠØµ ÙˆØ­ÙŠØ¯Ø© (icon-method-compass.png + ÙˆØ³Ù… Ù†Ø­Ø§Ø³ÙŠ Ù„Ù„Ø®Ù„Ù„ + Ø²Ø±Ù‘ Ø£Ø®Ø¶Ø± ÙˆØ­ÙŠØ¯)ØŒ
//     ÙˆÙ…Ø±Ø§Ø­Ù„ ÙˆØ±Ù‚Ø© Ø§Ù„Ø§Ù…ØªØ­Ø§Ù† Ø§Ù„Ø£Ø±Ø¨Ø¹ Ø§Ù„Ù…Ø±Ù‚Ù‘Ù…Ø© (01â€“04) Ø¨ØµÙÙˆÙ ÙˆØ±Ø´Ø§Øª Ø£Ø­Ø§Ø¯ÙŠØ© Ø§Ù„Ø¹Ù…ÙˆØ¯.
//   â€¢ Ø§Ù„ØªØ¨ÙˆÙŠØ¨ Ø¨ â€” Ù…ÙˆØ§Ø¶ÙŠØ¹ Ø§Ù„Ø¨Ø§Ùƒ: Ø¨Ø·Ø§Ù‚Ø© Ø§Ù„Ø¨Ø·Ù„ Ù„Ù„Ù…ÙˆØ§Ø¶ÙŠØ¹ Ø§Ù„Ø±Ø³Ù…ÙŠØ© (2023â€“2026) Ù…Ø¹ Ù‚ÙØ² Ø³Ø±ÙŠØ¹ Ù„Ù„Ø¯ÙˆØ±Ø§ØªØŒ
//     ÙˆØ¨Ø·Ø§Ù‚ØªØ§Ù† Ø¬Ø§Ø¯Ù‘ØªØ§Ù† Ø£Ø³ÙÙ„Ù‡Ø§: Â«Ù…Ø®ØªØ¨Ø± Ø§Ù„ØªØ­Ø±ÙŠØ± Ø§Ù„Ø¹Ù„Ù…ÙŠÂ» ÙˆÂ«Ù‚Ø§Ø¹Ø© Ø§Ù„Ø§Ù…ØªØ­Ø§Ù†Â».
// ØµÙØ± SVG ÙÙŠ Ø§Ù„ÙˆØ§Ø¬Ù‡Ø©ØŒ ØµÙØ± Ø¹Ø¨Ø§Ø±Ø§Øª ØªØ­ÙÙŠØ²ÙŠØ©ØŒ ØµÙØ± Ø£Ù‚ÙØ§Ù„ Ù…Ø²Ø¯ÙˆØ¬Ø©.

import { useEffect, useMemo, useState } from 'react';
import { FileText, LineChart, Timer } from 'lucide-react';
import {
  NOMBRE_SUJETS_PUBLIES,
  SUJETS_PUBLIES,
  calculerBilanEpisodesSujet,
} from '../data/bac/publies';
import type { Etat } from '../types';
import {
  EVENT_BAC_EPISODES_MAJ,
  chargerScoresEpisodesBac,
} from '../utils/bacEpisodes';
import { nb } from '../utils/dates';
import type { TypeDefi } from '../utils/defis';
import {
  abonnerPassBac,
  estPassBacActif,
  peutOuvrirSujetBac,
} from '../utils/passBac';
import { sonClic } from '../utils/son';
import type { Qualite } from '../utils/srs';
import { BdiLtr } from './BdiLtr';
import RappelTroisQuestions from './RappelTroisQuestions';
import CarnetPocheMethodo from './methodologie/CarnetPocheMethodo';
import MethodeExpressPanel, { type ModuleAcademieActif } from './methodologie/MethodeExpressPanel';
import type { MouleSqueletteId } from '../data/methodologie/academie8Min';

interface Props {
  etat: Etat;
  onResultatKafaa?: (
    key: string,
    qualite: Qualite,
    meta: { verbe: string; exercice: string; erreur: string },
    estRevue?: boolean,
  ) => void;
  onDemarrerRevueCroisee?: () => void;
  onChoisirDefi?: (type: TypeDefi) => void;
  onAllerExercices?: () => void;
  onOuvrirUltimes: () => void;
  onOuvrirSujetsBac?: (simulationDirecte?: boolean) => void;
  onOuvrirDefiDocumentBac?: (uniteId?: string) => void;
  onOuvrirDefi90s?: (uniteId?: string) => void;
  onOuvrirAnalyse60s?: (uniteId?: string) => void;
  onOuvrirLaboRedaction?: () => void;
  onOuvrirSalleExamen?: () => void;
  onOuvrirBaniTexte?: (uniteId?: string) => void;
  onOuvrirReadiness?: (uniteId?: string) => void;
  onLancerAudioEtFakh?: (uniteId: string) => void;
  onOuvrirYoutubeCheck?: (uniteId?: string) => void;
  onOuvrirMethodo: () => void;
  onOuvrirAteliersMethodo?: (cible?: { piste?: string; vue?: string }) => void;
  onOuvrirSujetBacCible?: (sujetId: string, exoNum: 1 | 2 | 3) => void;
  onOuvrirFlashcards?: () => void;
  onOuvrirSyntheses?: () => void;
  onOuvrirAteliersCartes?: () => void;
  onOuvrirSchemas: () => void;
  ouvertRappel3q?: boolean;
  onTravailEffectue?: () => void;
  onOuvrirLecon?: (lessonId: string) => void;
  passActif?: boolean;
  stationMethodoInitiale?: ModuleAcademieActif;
  mouleSqueletteInitial?: MouleSqueletteId;
  onStationMethodoConsommee?: () => void;
  onStationActiveChange?: (active: boolean) => void;
}

type OngletStudioBac = 'methodologie' | 'sujets';

export default function Tadarobati({
  etat,
  onOuvrirUltimes,
  onOuvrirSujetsBac,
  onOuvrirDefiDocumentBac,
  onOuvrirSalleExamen,
  onOuvrirReadiness,
  onLancerAudioEtFakh,
  onOuvrirSujetBacCible,
  ouvertRappel3q,
  onTravailEffectue,
  onOuvrirLecon,
  passActif: passProp,
  stationMethodoInitiale = null,
  mouleSqueletteInitial,
  onStationMethodoConsommee,
  onStationActiveChange,
}: Props) {
  const [ongletActif, setOngletActif] = useState<OngletStudioBac>('methodologie');
  const [carnetPocheOuvert, setCarnetPocheOuvert] = useState(false);
  const [passActif, setPassActif] = useState<boolean>(() => passProp ?? estPassBacActif());
  const [episodesVersion, setEpisodesVersion] = useState(0);

  useEffect(() => {
    if (stationMethodoInitiale) {
      setOngletActif('methodologie');
    }
  }, [stationMethodoInitiale]);

  useEffect(() => {
    if (passProp !== undefined) setPassActif(passProp);
  }, [passProp]);

  useEffect(() => abonnerPassBac((e) => setPassActif(e.actif)), []);

  useEffect(() => {
    const majEp = () => setEpisodesVersion((v) => v + 1);
    window.addEventListener(EVENT_BAC_EPISODES_MAJ, majEp);
    return () => {
      window.removeEventListener(EVENT_BAC_EPISODES_MAJ, majEp);
    };
  }, []);

  function ouvrirBacCible(sujetId: string, exoNum: 1 | 2 | 3) {
    if (onOuvrirSujetBacCible) {
      onOuvrirSujetBacCible(sujetId, exoNum);
      return;
    }
    const annee = Number(sujetId.slice(0, 4)) || 2026;
    try {
      sessionStorage.setItem(
        'kunz_sujets_nav_v1',
        JSON.stringify({ annee, sujetId, exoNum, exoActif: exoNum, modeAutonomie: 'boussole' }),
      );
    } catch {
      // ØªØ¬Ø§Ù‡Ù„
    }
    if (onOuvrirSujetsBac) onOuvrirSujetsBac(false);
    else onOuvrirUltimes();
  }

  function ouvrirSujetRapide(sujetId: string, annee: number) {
    sonClic();
    try {
      sessionStorage.setItem(
        'kunz_sujets_nav_v1',
        JSON.stringify({ annee, sujetId, exoActif: 1, mode: 'lecture', filtreFigures: false }),
      );
    } catch {
      // ØªØ¬Ø§Ù‡Ù„
    }
    if (onOuvrirSujetsBac) onOuvrirSujetsBac(false);
    else onOuvrirUltimes();
  }

  const dernierReadiness = etat.examensReadiness?.[etat.examensReadiness.length - 1];
  const uniteActive = etat.onboarding?.uniteDepart;
  const sujetsAccesRapide = SUJETS_PUBLIES.slice(0, 4);
  const scoresEpisodes = useMemo(() => {
    void episodesVersion;
    return chargerScoresEpisodesBac();
  }, [episodesVersion]);

  return (
    <div
      dir="rtl"
      data-testid="bac-studio-page"
      className="studio-page mx-auto max-w-3xl space-y-5 px-4 pt-5 sm:px-5 sm:pt-6"
    >
      {/* ØªØ±ÙˆÙŠØ³Ø© Ù†Ø¸ÙŠÙØ© + Ø´Ø±ÙŠØ· Ø§Ù„ØªØ¨ÙˆÙŠØ¨ Ø§Ù„Ù…Ø²Ø¯ÙˆØ¬ Ø§Ù„Ù…Ù†Ø²Ù„Ù‚ (Ø¨Ù„Ø§ Ø³Ø·Ø± ÙˆØµÙÙŠ Ù…ØªØ¹Ø¯Ø¯ Ø§Ù„Ø£Ø³Ø·Ø±) */}
      <header className="studio-enter space-y-3" style={{ '--studio-stagger': 0 } as React.CSSProperties}>
        <h1 className="font-naskh text-xl font-black text-[var(--studio-ink)] sm:text-2xl">
          Ø§Ù„Ø¨Ø§Ùƒ ÙˆØ§Ù„Ù…Ù†Ù‡Ø¬ÙŠØ©
        </h1>

        <div
          role="tablist"
          aria-label="Ø£Ù‚Ø³Ø§Ù… Ø§Ù„Ø¨Ø§Ùƒ ÙˆØ§Ù„Ù…Ù†Ù‡Ø¬ÙŠØ©"
          data-testid="bac-studio-tabs"
          className="studio-tabs-bar"
        >
          <span
            className="studio-tabs-slider"
            data-index={ongletActif === 'methodologie' ? 0 : 1}
            aria-hidden="true"
          />
          <button
            type="button"
            role="tab"
            data-testid="tab-bac-methodologie"
            aria-selected={ongletActif === 'methodologie'}
            onClick={() => {
              sonClic();
              setOngletActif('methodologie');
            }}
            className="studio-tab-btn"
          >
            Ø§Ù„Ù…Ù†Ù‡Ø¬ÙŠØ©
          </button>
          <button
            type="button"
            role="tab"
            data-testid="tab-bac-sujets"
            aria-selected={ongletActif === 'sujets'}
            onClick={() => {
              sonClic();
              setOngletActif('sujets');
            }}
            className="studio-tab-btn"
          >
            Ù…ÙˆØ§Ø¶ÙŠØ¹ Ø§Ù„Ø¨Ø§Ùƒ
          </button>
        </div>
      </header>

      {/* Ø¥Ø­Ù…Ø§Ø¡ Ø§Ù„Ø£Ø³Ø¦Ù„Ø© Ø§Ù„Ø«Ù„Ø§Ø«Ø© Ø¹Ù†Ø¯ Ø·Ù„Ø¨Ù‡ ØµØ±Ø§Ø­Ø©Ù‹ */}
      {ouvertRappel3q && (
        <RappelTroisQuestions
          etat={etat}
          ouvertInitial={ouvertRappel3q}
          onTravailEffectue={onTravailEffectue}
          onOuvrirLecon={onOuvrirLecon}
        />
      )}

      {/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
          Ø§Ù„ØªØ¨ÙˆÙŠØ¨ Ø£ â€” Ø£ÙƒØ§Ø¯ÙŠÙ…ÙŠØ© Ø§Ù„Ù…Ù†Ù‡Ø¬ÙŠØ© ÙÙŠ 8 Ø¯Ù‚Ø§Ø¦Ù‚ + Ø¨ÙˆØµÙ„Ø© Ø§Ù„ØªÙ…Ø±ÙŠÙ† (GPS)
         â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */}
      {ongletActif === 'methodologie' && (
        <div
          role="tabpanel"
          aria-label="Ø£Ø³ØªÙˆØ¯ÙŠÙˆ Ø§Ù„Ù…Ù†Ù‡Ø¬ÙŠØ©"
          data-testid="panel-bac-methodologie"
        >
          <MethodeExpressPanel
            onOuvrirDictionnaire26={() => setCarnetPocheOuvert(true)}
            onOuvrirSujetBacCible={ouvrirBacCible}
            onTravailEffectue={onTravailEffectue}
            moduleInitial={stationMethodoInitiale}
            mouleSqueletteInitial={mouleSqueletteInitial}
            onModuleInitialConsomme={onStationMethodoConsommee}
            onStationActiveChange={onStationActiveChange}
          />
        </div>
      )}

      {/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
          Ø§Ù„ØªØ¨ÙˆÙŠØ¨ Ø¨ â€” Ù…ÙˆØ§Ø¶ÙŠØ¹ Ø§Ù„Ø¨Ø§Ùƒ (3 ÙƒØªÙ„ ØµØ§ÙÙŠØ© ÙÙ‚Ø·: Ø§Ù„Ù…ÙˆØ§Ø¶ÙŠØ¹ Ø§Ù„Ø±Ø³Ù…ÙŠØ© + ØªØ­Ø¯Ù‘ÙŠ 5 Ø¯ + Ù‚Ø§Ø¹Ø© Ø§Ù„Ø§Ù…ØªØ­Ø§Ù†)
         â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */}
      {ongletActif === 'sujets' && (
        <div
          role="tabpanel"
          aria-label="Ø£Ø±Ø´ÙŠÙ Ù…ÙˆØ§Ø¶ÙŠØ¹ Ø§Ù„Ø¨ÙƒØ§Ù„ÙˆØ±ÙŠØ§"
          data-testid="panel-bac-sujets"
          className="space-y-3.5"
        >
          {/* 1. Ø¨Ø·Ø§Ù‚Ø© Ø§Ù„Ø¨Ø·Ù„ â€” 6 Ù…ÙˆØ§Ø¶ÙŠØ¹ Ø¨Ø§Ùƒ Ø±Ø³Ù…ÙŠØ© (2024â€“2026) + Ù…ÙˆØ¶ÙˆØ¹Ø§Ù† ØªØ¯Ø±ÙŠØ¨ÙŠØ§Ù† Ø¨Ù†Ù…Ø· Ø§Ù„Ø¨Ø§Ùƒ Ù…Ø¹ Ø´Ø¨ÙƒØ© 2Ã—2 Ù…ØªÙ†Ø§Ø¸Ø±Ø© */}
          <section
            data-testid="card-sujets-bac-hero"
            aria-label="Ù…ÙˆØ§Ø¶ÙŠØ¹ Ø§Ù„Ø¨ÙƒØ§Ù„ÙˆØ±ÙŠØ§"
            className="studio-hero studio-enter p-4 sm:p-6"
            style={{ '--studio-stagger': 1 } as React.CSSProperties}
          >
            <div className="relative z-10 flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="studio-brass-tag tnum px-2 py-0.5 text-[10.5px]">
                    5 Ù† Â· 7 Ù† Â· 8 Ù†
                  </span>
                  <span className="tnum text-[11px] font-bold text-emerald-300/90">
                    {nb(Math.max(0, NOMBRE_SUJETS_PUBLIES - 2))} Ù…ÙˆØ§Ø¶ÙŠØ¹ Ø¨Ø§Ùƒ Ø±Ø³Ù…ÙŠØ© (<BdiLtr>2024â€“2026</BdiLtr>) + Ù…ÙˆØ¶ÙˆØ¹Ø§Ù† ØªØ¯Ø±ÙŠØ¨ÙŠØ§Ù† Ø¨Ù†Ù…Ø· Ø§Ù„Ø¨Ø§Ùƒ
                  </span>
                </div>

                <h2 className="font-naskh mt-2 text-lg font-black leading-snug text-[#F3F6F4] sm:text-2xl">
                  Ù…ÙˆØ§Ø¶ÙŠØ¹ Ø§Ù„Ø¨Ø§Ùƒ (<BdiLtr>2023â€“2026</BdiLtr>)
                </h2>
                <p className="mt-1 text-xs font-medium leading-relaxed text-[#9BB3A8]">
                  Ø¨Ù†Ø¸Ø§Ù… Ø§Ù„Ø­Ù„Ù‚Ø§Øª (<BdiLtr>Øª1 Â· Øª2 Â· Øª3</BdiLtr>) ÙˆØªØµØ­ÙŠØ­ <BdiLtr>0.25</BdiLtr> Ù† ÙŠÙØ¬Ù…Ø¹ ØªÙ„Ù‚Ø§Ø¦ÙŠÙ‹Ø§ Ø¹Ù„Ù‰ <BdiLtr>20</BdiLtr>.
                </p>
              </div>

              <div
                className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-emerald-200/18 bg-emerald-400/12 text-emerald-200 sm:h-14 sm:w-14"
                aria-hidden="true"
              >
                <FileText className="h-6 w-6 sm:h-7 sm:w-7" strokeWidth={2} />
              </div>
            </div>

            {/* Ø´Ø±Ø§Ø¦Ø­ Ù‚ÙØ² Ø³Ø±ÙŠØ¹ Ù„Ø£Ø­Ø¯Ø« 4 Ù…ÙˆØ§Ø¶ÙŠØ¹ ÙÙŠ Ø´Ø¨ÙƒØ© 2Ã—2 Ù…ØªÙ†Ø§Ø¸Ø±Ø© */}
            <div
              className="relative z-10 mt-3.5 grid grid-cols-2 gap-1.5"
              aria-label="ÙˆØµÙˆÙ„ Ø³Ø±ÙŠØ¹ Ù„Ø£Ø­Ø¯Ø« Ø§Ù„Ø¯ÙˆØ±Ø§Øª"
            >
              {sujetsAccesRapide.map((s) => {
                const verrouille = !peutOuvrirSujetBac(s.id, passActif);
                const bilan = calculerBilanEpisodesSujet(s, scoresEpisodes);
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => ouvrirSujetRapide(s.id, s.annee)}
                    className="inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-lg border border-emerald-200/15 bg-white/[0.06] px-2.5 py-1 text-[11px] font-bold text-[#E6F1EC] transition hover:bg-white/[0.12] active:scale-[0.97]"
                  >
                    <span className="tnum whitespace-nowrap">
                      Ø¨Ø§Ùƒ {nb(s.annee)} Â· Ù…{nb(s.numero)}
                    </span>
                    {bilan.episodesFaits > 0 && (
                      <span className="tnum rounded bg-emerald-400/20 px-1.5 py-0.5 text-[10px] font-black text-emerald-200">
                        <BdiLtr>{`${bilan.totalNote}/20`}</BdiLtr>
                      </span>
                    )}
                    {verrouille && (
                      <span
                        className="studio-lock-glyph scale-75 text-[#E8CB73]"
                        aria-label="Pass Bac"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              data-testid="btn-open-sujets-bac"
              onClick={() => {
                sonClic();
                if (onOuvrirSujetsBac) onOuvrirSujetsBac(false);
                else onOuvrirUltimes();
              }}
              className="studio-cta-primary relative z-10 mt-3.5 w-full px-5 text-sm"
            >
              <span>Ø§Ø¨Ø¯Ø£ Ø­Ù„Ù‘ Ù…ÙˆØ¶ÙˆØ¹</span>
              <span aria-hidden="true">â†</span>
            </button>
          </section>

          {/* 2. ØªØ­Ø¯Ù‘ÙŠ ÙˆØ«ÙŠÙ‚Ø© Ø¨Ø§Ùƒ (5 Ø¯) â€” Ø¨Ø¯ÙˆÙ† Ø°ÙƒØ± 4 Ø³Ø§ 30 Ø¯ */}
          {onOuvrirDefiDocumentBac && (
            <button
              type="button"
              data-testid="btn-open-defi-document-bac"
              onClick={() => {
                sonClic();
                onOuvrirDefiDocumentBac(uniteActive);
              }}
              className="studio-card studio-card-interactive studio-enter flex w-full items-center gap-3 p-3.5 text-right"
              style={{ '--studio-stagger': 1.5 } as React.CSSProperties}
            >
              <div
                className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-emerald-soft)] text-[var(--studio-emerald)]"
                aria-hidden="true"
              >
                <LineChart className="h-5 w-5" strokeWidth={2} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-naskh text-sm font-black text-[var(--studio-ink)] sm:text-base">
                    ØªØ­Ø¯Ù‘ÙŠ ÙˆØ«ÙŠÙ‚Ø© Ø¨Ø§Ùƒ (5 Ø¯)
                  </h3>
                  <span className="studio-brass-tag tnum px-2 py-0.5 text-[10px]">
                    ÙˆØ«ÙŠÙ‚Ø© Ø±Ø³Ù…ÙŠØ© Â· 0.25 Ù†
                  </span>
                </div>
                <p className="mt-0.5 text-xs font-medium text-[var(--studio-ink-muted)]">
                  Ù…Ù†Ø­Ù†Ù‰ Ø£Ùˆ Ø¬Ø¯ÙˆÙ„ Ù…Ù† Ø¯ÙˆØ±Ø§Øª <BdiLtr>2023â€“2026</BdiLtr> Ø¨Ù€ 3 Ø£Ø³Ø¦Ù„Ø© Ø¨Ø§Ù„Ù„Ù…Ø³.
                </p>
              </div>
              <span
                className="studio-chevron-inline shrink-0 text-[var(--studio-ink-muted)]"
                aria-hidden="true"
              />
            </button>
          )}

          {/* ØµÙ†Ø¯ÙˆÙ‚ Ø§Ù„Ø£Ø¯ÙˆØ§Øª â€” 3 outils complÃ©mentaires uniquement */}
          <p data-testid="tadarobati-boite-outils-titre" className="px-1 pt-1 text-[11px] font-extrabold tracking-[0.14em] text-[var(--studio-ink-muted)]">
            ØµÙ†Ø¯ÙˆÙ‚ Ø§Ù„Ø£Ø¯ÙˆØ§Øª Â· ØªØ¯Ø±ÙŠØ¨Ø§Øª Ø¥Ø¶Ø§ÙÙŠØ©
          </p>

          <div className="space-y-2.5" data-testid="tadarobati-boite-outils">
            <button
              type="button"
              data-testid="btn-open-simulation-papier"
              onClick={() => { sonClic(); onOuvrirSalleExamen?.(); }}
              className="studio-card studio-card-interactive studio-enter flex w-full items-center gap-3 p-3.5 text-right"
              style={{ '--studio-stagger': 2 } as React.CSSProperties}
            >
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[var(--studio-brass-border)] bg-[var(--studio-brass-soft)] text-[var(--studio-brass)]" aria-hidden="true">
                <Timer className="h-5 w-5" strokeWidth={2} />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-naskh text-sm font-black text-[var(--studio-ink)]">Ù‚Ø§Ø¹Ø© Ø§Ù„Ø§Ù…ØªØ­Ø§Ù†</h3>
                <p className="mt-0.5 text-[11.5px] font-medium text-[var(--studio-ink-muted)]">Ù…Ø­Ø§ÙƒØ§Ø© Ø§Ù…ØªØ­Ø§Ù† Ø­Ù‚ÙŠÙ‚ÙŠ ÙˆØªÙˆÙ‚ÙŠØª Ù…Ù†Ø¸Ù‘Ù…</p>
              </div>
              <span className="studio-chevron-inline shrink-0 text-[var(--studio-ink-muted)]" aria-hidden="true" />
            </button>

            <button
              type="button"
              data-testid="btn-open-readiness"
              onClick={() => { sonClic(); if (onOuvrirReadiness) onOuvrirReadiness(uniteActive); else onOuvrirSalleExamen?.(); }}
              className="studio-card studio-card-interactive studio-enter flex w-full items-center gap-3 p-3.5 text-right"
              style={{ '--studio-stagger': 2.2 } as React.CSSProperties}
            >
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-emerald-soft)] text-[var(--studio-emerald)]" aria-hidden="true">
                <LineChart className="h-5 w-5" strokeWidth={2} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-naskh text-sm font-black text-[var(--studio-ink)]">Ø§Ø®ØªØ¨Ø§Ø± Ø§Ù„Ø¬Ø§Ù‡Ø²ÙŠØ© (<BdiLtr>/20</BdiLtr>)</h3>
                  {dernierReadiness && <span className="studio-brass-tag tnum shrink-0 px-2 py-0.5 text-[10px]"><BdiLtr>{`${dernierReadiness.noteSur20.toFixed(1)}/20`}</BdiLtr></span>}
                </div>
                <p className="mt-0.5 text-[11.5px] font-medium text-[var(--studio-ink-muted)]">Ù‚ÙŠÙ‘Ø³ Ù…Ø³ØªÙˆØ§Ùƒ Ø§Ù„Ø­Ø§Ù„ÙŠ ÙˆØ§ÙƒØªØ´Ù Ù†Ù‚Ø§Ø· Ø§Ù„Ø¶Ø¹Ù</p>
              </div>
              <span className="studio-chevron-inline shrink-0 text-[var(--studio-ink-muted)]" aria-hidden="true" />
            </button>

            {onLancerAudioEtFakh && (
              <button
                type="button"
                data-testid="btn-open-fakh-session23h"
                onClick={() => { sonClic(); onLancerAudioEtFakh(uniteActive ?? 'u1'); }}
                className="studio-card studio-card-interactive studio-enter flex w-full items-center gap-3 p-3.5 text-right"
                style={{ '--studio-stagger': 2.4 } as React.CSSProperties}
              >
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] text-[var(--studio-ink)]" aria-hidden="true">
                  <span className="text-base font-black">!</span>
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-naskh text-sm font-black text-[var(--studio-ink)]">ØµÙŠÙ‘Ø§Ø¯ Ø§Ù„ÙØ®Ø§Ø® Â· Ø¬Ù„Ø³Ø© Ø³Ø±ÙŠØ¹Ø©</h3>
                  <p className="mt-0.5 text-[11.5px] font-medium text-[var(--studio-ink-muted)]">Ø§ÙƒØªØ´Ù ÙØ®Ø§Ø® Ø§Ù„Ø¨Ø§Ùƒ Ø§Ù„Ø´Ø§Ø¦Ø¹Ø© ÙÙŠ Ø¨Ø¶Ø¹ Ø¯Ù‚Ø§Ø¦Ù‚</p>
                </div>
                <span className="studio-chevron-inline shrink-0 text-[var(--studio-ink-muted)]" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* ÙƒØ±Ø§Ø³ Ø§Ù„Ø¬ÙŠØ¨ Ø§Ù„ÙÙˆØ±ÙŠ Ù„Ù€ 26 ÙØ¹Ù„Ù‹Ø§ Ø£Ø¯Ø§Ø¦ÙŠÙ‹Ø§ */}
      <CarnetPocheMethodo
        ouvert={carnetPocheOuvert}
        onFermer={() => setCarnetPocheOuvert(false)}
      />
    </div>
  );
}

