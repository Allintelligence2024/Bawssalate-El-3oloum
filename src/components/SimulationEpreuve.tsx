// محاكاة الامتحان (4 سا 30 د) — تستخدم نفس شاشة ورقة البكالوريا الموحّدة دون أي تخطيط مختلف.
// الفارقان الوحيدان أثناء المحاكاة: مؤقّت هادئ في الشريط العلوي، وقفل البوصلة والتصحيح حتى «أنهيت الامتحان».

import { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';
import type { SujetOfficiel } from '../data/sujetsOfficiels';
import type { NiveauMaitrise } from '../utils/entrainement';
import { DUREE_BAC_MIN, formatDuree } from '../utils/simulation';
import { BdiLtr } from './BdiLtr';
import FocusShell from './FocusShell';
import EntraineurSujet from './EntraineurSujet';

export interface SimulationEpreuveProps {
  sujet: SujetOfficiel;
  evaluations: Record<string, NiveauMaitrise>;
  brouillons: Record<string, string>;
  onEvaluer: (cle: string, niveau: NiveauMaitrise) => void;
  onBrouillon: (cle: string, texte: string) => void;
  onFermer: () => void;
}

export default function SimulationEpreuve({
  sujet,
  onFermer,
}: SimulationEpreuveProps) {
  const [phase, setPhase] = useState<'en_cours' | 'correction'>('en_cours');
  const [secondesRestantes, setSecondesRestantes] = useState(DUREE_BAC_MIN * 60);
  const [simBrouillons, setSimBrouillons] = useState<Record<string, string>>({});
  const [simEvaluations, setSimEvaluations] = useState<Record<string, NiveauMaitrise>>({});
  const [exoActif, setExoActif] = useState<number>(sujet.exercices[0]?.numero ?? 1);

  useEffect(() => {
    if (phase !== 'en_cours') return;
    const id = window.setInterval(() => {
      setSecondesRestantes((s) => Math.max(0, s - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase]);

  const tempsEcouleMin = Math.max(
    1,
    Math.round((DUREE_BAC_MIN * 60 - secondesRestantes) / 60),
  );

  return (
    <FocusShell
      titre={`محاكاة باك ${sujet.annee} · م${sujet.numero}`}
      onQuitter={onFermer}
      labelQuitter="خروج من المحاكاة"
      actionGauche={
        phase === 'en_cours' ? (
          <div className="flex items-center gap-1.5">
            <span className="inline-flex h-8 items-center gap-1 rounded-lg border border-line bg-cream px-2 text-xs font-extrabold text-forest-deep">
              <Clock className="h-3.5 w-3.5 text-forest" aria-hidden="true" />
              <BdiLtr className="tnum">{formatDuree(secondesRestantes)}</BdiLtr>
            </span>
            <button
              type="button"
              onClick={() => setPhase('correction')}
              className="h-8 rounded-lg bg-forest px-2.5 text-[11px] font-extrabold text-paper"
            >
              أنهيت الامتحان
            </button>
          </div>
        ) : undefined
      }
      testId="simulation-epreuve-shell"
    >
      <EntraineurSujet
        sujet={sujet}
        exoActif={exoActif}
        onChangerExo={setExoActif}
        evaluations={simEvaluations}
        brouillons={simBrouillons}
        onEvaluer={(cle, niveau) =>
          setSimEvaluations((prev) => ({ ...prev, [cle]: niveau }))
        }
        onBrouillon={(cle, texte) =>
          setSimBrouillons((prev) => ({ ...prev, [cle]: texte }))
        }
        onFermer={onFermer}
        simulationEnCours={phase === 'en_cours'}
        simulationTerminee={phase === 'correction'}
        tempsEcouleMin={tempsEcouleMin}
        onTerminerSimulation={() => setPhase('correction')}
        onQuitterSimulation={onFermer}
      />
    </FocusShell>
  );
}
