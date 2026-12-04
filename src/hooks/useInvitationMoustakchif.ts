// src/hooks/useInvitationMoustakchif.ts
// خطاف React يجمع حالة التلميذ الموحّدة، يحسب الدعوة أو الجسر البشري،
// يُصدر التوصيات القابلة للتتبّع، ويُحدّث تلقائيًّا عند عودة الصفحة للواجهة أو إتمام عمل.

import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Etat } from '../types';
import { assemblerEtatEleve, type EtatEleve } from '../utils/etatEleve';
import {
  invitationDuMoment,
  relaisDuMoment,
  type DecisionRelais,
  type InvitationMoustakchif,
} from '../utils/invitationMoustakchif';
import {
  emettrePrescription,
  marquerAcceptee,
  marquerIgnoree,
  marquerSuivie,
} from '../utils/prescriptions';

export interface EtatCoachHook {
  etatEleve: EtatEleve;
  invitation: InvitationMoustakchif | null;
  relais: DecisionRelais;
  prescriptionId: string | null;
  accepterInvitation: () => void;
  ignorerInvitation: () => void;
  signalerTravailEffectue: () => void;
  rafraichir: () => void;
}

export function useInvitationMoustakchif(
  etat: Etat,
  enSessionActive: boolean,
  glossaireOuvert: boolean,
): EtatCoachHook {
  const [tick, setTick] = useState(0);
  const [delaiInitialPasse, setDelaiInitialPasse] = useState(false);
  const rafraichir = useCallback(() => setTick((n) => n + 1), []);

  // احترام قاعدة عدم الإزعاج عند الفتح: لا تظهر فقاعة الدعوة فور تحميل الصفحة الأولى
  useEffect(() => {
    const id = window.setTimeout(() => setDelaiInitialPasse(true), 12000);
    return () => window.clearTimeout(id);
  }, []);

  // التحديث الهادئ عند عودة التلميذ إلى التطبيق
  useEffect(() => {
    const onVis = () => {
      if (document.visibilityState === 'visible') rafraichir();
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, [rafraichir]);

  const etatEleve = useMemo(() => {
    void tick;
    return assemblerEtatEleve(etat);
  }, [etat, tick]);

  const relais = useMemo(
    () =>
      relaisDuMoment(etatEleve, {
        enSessionActive,
        glossaireOuvert,
      }),
    [etatEleve, enSessionActive, glossaireOuvert],
  );

  // قاعدة الصوت الواحد: لا تظهر الدعوة التلقائية إذا كان الجسر البشري نشطًا أو قبل انقضاء مهلة الهدوء
  const invitation = useMemo(() => {
    if (relais || !delaiInitialPasse) return null;
    return invitationDuMoment(etatEleve, {
      enSessionActive,
      glossaireOuvert,
    });
  }, [etatEleve, enSessionActive, glossaireOuvert, relais, delaiInitialPasse]);

  const [prescriptionId, setPrescriptionId] = useState<string | null>(null);

  useEffect(() => {
    if (!invitation) {
      setPrescriptionId(null);
      return;
    }
    const rx = emettrePrescription(invitation.motif, invitation.etapeEscalade);
    setPrescriptionId(rx.id);
  }, [invitation]);

  const accepterInvitation = useCallback(() => {
    if (prescriptionId) {
      marquerAcceptee(prescriptionId);
      rafraichir();
    }
  }, [prescriptionId, rafraichir]);

  const ignorerInvitation = useCallback(() => {
    if (prescriptionId) {
      marquerIgnoree(prescriptionId);
      setPrescriptionId(null);
      rafraichir();
    }
  }, [prescriptionId, rafraichir]);

  const signalerTravailEffectue = useCallback(() => {
    marquerSuivie();
    rafraichir();
  }, [rafraichir]);

  return {
    etatEleve,
    invitation,
    relais,
    prescriptionId,
    accepterInvitation,
    ignorerInvitation,
    signalerTravailEffectue,
    rafraichir,
  };
}
