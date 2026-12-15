// src/hooks/useInvitationMoustakchif.ts
// خطّاف موحّد يربط «بوصلة التوجيه» بالمخازن الحقيقية الأربعة وبالتبويبات الأربع.
// يحافظ على الحلقة المغلقة الصادقة: emise → acceptee (نيّة) → suivie (عمل فعلي فقط) | ignoree (هدنة 6 ساعات).

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Etat } from '../types';
import { EVENT_BAC_EPISODES_MAJ } from '../utils/bacEpisodes';
import { assemblerEtatEleve, type EtatEleve } from '../utils/etatEleve';
import { EVENT_ERROR_LOG_MAJ } from '../utils/errorLog';
import {
  invitationDuMoment,
  recommandationPrioritaireDirecte,
  type RecommandationBoussole,
} from '../utils/invitationMoustakchif';
import { EVENT_METHODO_V3_MAJ } from '../utils/methodoStore';
import {
  EVENT_PRESCRIPTIONS_MAJ,
  emettrePrescription,
  marquerAcceptee,
  marquerIgnoree,
  marquerSuivie,
} from '../utils/prescriptions';

export interface EtatHookCoach {
  etatEleve: EtatEleve;
  recommandation: RecommandationBoussole | null;
  prioriteDirecte: RecommandationBoussole;
  accepterRecommandation: () => void;
  ignorerRecommandation: () => void;
  signalerTravailEffectue: () => void;
  rafraichir: () => void;
}

export function useInvitationMoustakchif(
  etat: Etat,
  enSessionActive: boolean,
  glossaireOuvert: boolean,
): EtatHookCoach {
  const [tick, setTick] = useState(0);
  const prescriptionActiveId = useRef<string | null>(null);

  const rafraichir = useCallback(() => {
    setTick((t) => t + 1);
  }, []);

  // مزامنة فورية عند تحديث أي مخزن حقيقي من المخازن الأربعة أو التوصيات
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onMaj = () => setTick((t) => t + 1);
    const onVis = () => {
      if (document.visibilityState === 'visible') setTick((t) => t + 1);
    };
    window.addEventListener(EVENT_METHODO_V3_MAJ, onMaj);
    window.addEventListener(EVENT_BAC_EPISODES_MAJ, onMaj);
    window.addEventListener(EVENT_ERROR_LOG_MAJ, onMaj);
    window.addEventListener(EVENT_PRESCRIPTIONS_MAJ, onMaj);
    window.addEventListener('storage', onMaj);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      window.removeEventListener(EVENT_METHODO_V3_MAJ, onMaj);
      window.removeEventListener(EVENT_BAC_EPISODES_MAJ, onMaj);
      window.removeEventListener(EVENT_ERROR_LOG_MAJ, onMaj);
      window.removeEventListener(EVENT_PRESCRIPTIONS_MAJ, onMaj);
      window.removeEventListener('storage', onMaj);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  const etatEleve = useMemo(() => {
    void tick;
    return assemblerEtatEleve(etat);
  }, [etat, tick]);

  const recommandation = useMemo<RecommandationBoussole | null>(() => {
    void tick;
    return invitationDuMoment(etatEleve, {
      enSessionActive,
      glossaireOuvert,
      etatBrut: etat,
    });
  }, [etatEleve, enSessionActive, glossaireOuvert, etat, tick]);

  const prioriteDirecte = useMemo(
    () => recommandationPrioritaireDirecte(etatEleve, etat),
    [etatEleve, etat],
  );

  // إصدار توصية `en_attente` مرّة واحدة لكل دافع/هدف نشط
  useEffect(() => {
    if (!recommandation) {
      prescriptionActiveId.current = null;
      return;
    }
    const rx = emettrePrescription(
      recommandation.motif,
      recommandation.etapeEscalade,
      Date.now(),
      undefined,
      recommandation.cibleCle,
    );
    prescriptionActiveId.current = rx.id;
  }, [recommandation?.motif, recommandation?.etapeEscalade, recommandation?.cibleCle]);

  const accepterRecommandation = useCallback(() => {
    if (prescriptionActiveId.current) {
      marquerAcceptee(prescriptionActiveId.current);
    }
    rafraichir();
  }, [rafraichir]);

  const ignorerRecommandation = useCallback(() => {
    marquerIgnoree(prescriptionActiveId.current);
    prescriptionActiveId.current = null;
    rafraichir();
  }, [rafraichir]);

  const signalerTravailEffectue = useCallback(() => {
    marquerSuivie();
    prescriptionActiveId.current = null;
    rafraichir();
  }, [rafraichir]);

  return {
    etatEleve,
    recommandation,
    prioriteDirecte,
    accepterRecommandation,
    ignorerRecommandation,
    signalerTravailEffectue,
    rafraichir,
  };
}
