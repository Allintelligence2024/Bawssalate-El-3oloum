// غلاف صفحة «المنهجية» النظيف — يركّب مباشرةً أكاديمية الـ 8 دقائق + بوصلة التمرين (GPS)
// مع كراس الأفعال الأدائية (26). صفر حالة زومبي، صفر ورشات قديمة مكرّرة.

import { useState } from 'react';
import { useOverlayBackGuard } from '../hooks/useOverlayBackGuard';
import type { FauteCarnet } from '../types';
import type { BoussoleAttemptEvent } from '../types/boussoleBridge';
import type { Qualite } from '../utils/srs';
import CarnetPocheMethodo from './methodologie/CarnetPocheMethodo';
import MethodeExpressPanel, { type ModuleAcademieActif } from './methodologie/MethodeExpressPanel';

export interface Props {
  onFermer: () => void;
  enPagePrincipale?: boolean;
  uniteInitiale?: string;
  modeInitial?: 'hub' | 'niveaux';
  pisteInitiale?: string;
  vueInitiale?: string;
  lancerSprintDirect?: boolean;
  onSprintConsomme?: () => void;
  onResultatKafaa?: (
    key: string,
    qualite: Qualite,
    meta: { verbe: string; exercice: string; erreur: string },
    estRevue?: boolean,
  ) => void;
  onCarnetFaute?: (f: Omit<FauteCarnet, 'id' | 'ts'>) => void;
  onOuvrirSynthese?: (data: {
    uniteId: string;
    sujet: string;
    question: string;
    modele: string[];
    pieges: string[];
    diagnostic: { id: string; ar: string };
  }) => void;
  onOuvrirMourchid?: () => void;
  onBoussoleEvent?: (ev: BoussoleAttemptEvent) => void;
  onOuvrirBriques?: () => void;
  onOuvrirUltimes?: () => void;
  onOuvrirSujetBacCible?: (sujetId: string, exoNum: 1 | 2 | 3) => void;
}

function resoudreModuleInitial(vueInitiale?: string): ModuleAcademieActif {
  if (vueInitiale === 'poches' || vueInitiale === 'analyse60s' || vueInitiale === 'taches') {
    return 'poches';
  }
  if (vueInitiale === 'squelette' || vueInitiale === 'squelettes' || vueInitiale === 'briques') {
    return 'squelette';
  }
  if (vueInitiale === 'stylo' || vueInitiale === 'corrige90s' || vueInitiale === 'correcteur') {
    return 'stylo';
  }
  if (vueInitiale === 'texte' || vueInitiale === 'schema' || vueInitiale === 'texte_schema') {
    return 'texte_schema';
  }
  return null;
}

export default function Methodologie({
  onFermer,
  vueInitiale,
  onOuvrirSujetBacCible,
}: Props) {
  useOverlayBackGuard(true, onFermer);
  const [carnetOuvert, setCarnetOuvert] = useState(vueInitiale === 'verbes');
  const moduleInitial = resoudreModuleInitial(vueInitiale);
  const ongletTexteSchemaInitial = vueInitiale === 'schema' ? 'schema' : 'texte';
  const ouvrirGpsInitial = vueInitiale === 'gps';

  return (
    <div
      dir="rtl"
      data-testid="methodologie-page"
      className="studio-page mx-auto max-w-3xl space-y-4 px-4 pb-24 pt-5 sm:px-5 sm:pt-6"
    >
      <header className="flex items-center justify-between gap-3">
        <h1 className="font-naskh text-xl font-black text-[var(--studio-ink)] sm:text-2xl">
          المنهجية
        </h1>
        <button
          type="button"
          onClick={onFermer}
          aria-label="العودة إلى الباك والمنهجية"
          className="studio-btn-quiet min-h-[40px] px-3 text-xs font-extrabold"
        >
          رجوع →
        </button>
      </header>

      <MethodeExpressPanel
        onOuvrirDictionnaire26={() => setCarnetOuvert(true)}
        onOuvrirSujetBacCible={onOuvrirSujetBacCible}
        moduleInitial={moduleInitial}
        ongletTexteSchemaInitial={ongletTexteSchemaInitial}
        ouvrirGpsInitial={ouvrirGpsInitial}
      />

      <CarnetPocheMethodo
        ouvert={carnetOuvert}
        onFermer={() => setCarnetOuvert(false)}
      />
    </div>
  );
}
