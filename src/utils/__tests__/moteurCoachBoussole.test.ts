// src/utils/__tests__/moteurCoachBoussole.test.ts
// اختبارات وحدة صافية لمحرّك بوصلة التوجيه الموحّد (Phase 3):
//   1) بوابات الصمت الأربع (FocusShell، الليل 22h–07h، هدنة 6 ساعات، العمل النوعي اليوم)
//   2) السلسلة النوعية (`serieux: boolean` — النقر دون عمل فعلي لا يحتسب يومًا أبدًا)
//   3) التصعيد بعد 3 تجاهلات (بطاقة 60 ثانية) ثمّ التقاعد النهائي بعد الإخفاق الرابع
//   4) التوجيه الدقيق من الخطأ الأول في `kunz_error_log_v1` نحو المحطّة (01..04) أو درس الوحدة
//   5) الصدق المعلوماتي («لم يبدأ» عند غياب القياس) + التقدّم الطبيعي + ميزانية <= 35 كلمة.

import { describe, expect, it } from 'vitest';
import type { Etat } from '../../types';
import { CLE_SCORES_BAC_EPISODES } from '../bacEpisodes';
import { CLE_ERROR_LOG, type ErrorLogEntry } from '../errorLog';
import { assemblerEtatEleve, LIBELLE_STATUT_UNITE } from '../etatEleve';
import {
  ciblerReparationErreur,
  estHeureNuit,
  invitationDuMoment,
  reparationBilanEpisodeBac,
} from '../invitationMoustakchif';
import { CLE_METHODO_V3, etatMethodoVierge, type EtatMethodoV3 } from '../methodoStore';
import {
  chargerPrescriptions,
  emettrePrescription,
  EXPIRATION_PRESCRIPTION_MS,
  marquerAcceptee,
  marquerIgnoree,
  marquerSuivie,
  motifsRetires,
  SILENCE_APRES_IGNORE_MS,
} from '../prescriptions';
import type { StorageLike } from '../profilErreurs';

function creerStorageMemoire(): StorageLike {
  const map = new Map<string, string>();
  return {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => {
      map.set(k, v);
    },
    removeItem: (k) => {
      map.delete(k);
    },
  };
}

function creerEtatBase(overrides: Partial<Etat> = {}): Etat {
  return {
    version: 1,
    nom: 'أمين',
    objectif: 14,
    dateBac: '2026-06-14',
    progression: {},
    jalons: {},
    notes: [],
    carnet: [],
    journal: [],
    minutesTotales: 0,
    seancesComptees: 0,
    drills: {},
    revisions: 0,
    ...overrides,
  };
}

function creerMethodoComplet(updatedAt: number): EtatMethodoV3 {
  return {
    ...etatMethodoVierge(),
    pochesReussies: Array.from({ length: 10 }, (_, i) => `p${i + 1}`),
    squeletteToursReussis: ['t1', 't2', 't3'],
    styloCopiesCorrigees: ['c1', 'c2', 'c3', 'c4'],
    texteEtSchemaEtapes: ['e1', 'e2', 'e3', 'e4'],
    updatedAt,
  };
}

function creerErreur(partial: Partial<ErrorLogEntry> & Pick<ErrorLogEntry, 'competence'>): ErrorLogEntry {
  return {
    id: partial.id ?? `err-${partial.competence}`,
    uniteId: partial.uniteId ?? 'u4',
    competence: partial.competence,
    sourceType: partial.sourceType ?? 'bac',
    sourceId: partial.sourceId ?? '2026-2:e3:q1',
    titre: partial.titre ?? 'خطأ تجريبي',
    detail: partial.detail ?? 'تفصيل الخطأ',
    piege: partial.piege,
    nextReviewAt: partial.nextReviewAt ?? Date.now() - 1000,
    consecutiveSuccesses: 0,
    mastered: false,
    createdAt: partial.createdAt ?? Date.now(),
    sujetId: partial.sujetId,
    exoNum: partial.exoNum,
  };
}

describe('محرّك بوصلة التوجيه الموحّد (moteurDecision)', () => {
  const MIDI = new Date(2026, 4, 10, 14, 0, 0); // 2026-05-10 14:00

  it('يحترم بوابات الصمت الأربع بالكامل (FocusShell، 22h-07h، هدنة 6 ساعات، العمل النوعي اليوم)', () => {
    const storage = creerStorageMemoire();
    const etat = creerEtatBase();

    // الحالة المرجعية نهارًا دون عمل اليوم → توصية صالحة
    const etatJour = assemblerEtatEleve(etat, { maintenant: MIDI, storage });
    const recBase = invitationDuMoment(etatJour, {
      enSessionActive: false,
      maintenantMs: MIDI.getTime(),
      storage,
      etatBrut: etat,
    });
    expect(recBase).not.toBeNull();

    // 1) بوابة FocusShell / جلسة نشطة → صمت مطلق
    expect(
      invitationDuMoment(etatJour, {
        enSessionActive: true,
        maintenantMs: MIDI.getTime(),
        storage,
        etatBrut: etat,
      }),
    ).toBeNull();

    // 2) بوابة الليل (22h → 07h) → صمت مطلق
    expect(estHeureNuit(22)).toBe(true);
    expect(estHeureNuit(23)).toBe(true);
    expect(estHeureNuit(6)).toBe(true);
    expect(estHeureNuit(7)).toBe(false);
    const nuit = new Date(2026, 4, 10, 22, 30, 0);
    const etatNuit = assemblerEtatEleve(etat, { maintenant: nuit, storage });
    expect(
      invitationDuMoment(etatNuit, {
        enSessionActive: false,
        maintenantMs: nuit.getTime(),
        storage,
        etatBrut: etat,
      }),
    ).toBeNull();

    // 3) بوابة هدنة 6 ساعات بعد الضغط على «لاحقًا»
    const rx = emettrePrescription(recBase!.motif, 1, MIDI.getTime(), storage, recBase!.cibleCle);
    marquerIgnoree(rx.id, MIDI.getTime(), storage);
    expect(
      invitationDuMoment(etatJour, {
        enSessionActive: false,
        maintenantMs: MIDI.getTime() + SILENCE_APRES_IGNORE_MS - 1000,
        storage,
        etatBrut: etat,
      }),
    ).toBeNull();
    // بعد انقضاء الـ 6 ساعات يعود المحرّك للعمل
    expect(
      invitationDuMoment(etatJour, {
        enSessionActive: false,
        maintenantMs: MIDI.getTime() + SILENCE_APRES_IGNORE_MS + 1000,
        storage,
        etatBrut: etat,
      }),
    ).not.toBeNull();

    // 4) بوابة العمل النوعي اليوم (`serieux === true`) → صمت مطلق
    const storageTravail = creerStorageMemoire();
    storageTravail.setItem(
      CLE_SCORES_BAC_EPISODES,
      JSON.stringify({
        '2026-1:e1': {
          sujetId: '2026-1',
          exercice: 1,
          note: 4,
          bareme: 5,
          coches: 4,
          totalIndicateurs: 5,
          majLe: '2026-05-10',
        },
      }),
    );
    const etatTravail = assemblerEtatEleve(etat, { maintenant: MIDI, storage: storageTravail });
    expect(etatTravail.serieux).toBe(true);
    expect(etatTravail.aTravailleAujourdhui).toBe(true);
    expect(
      invitationDuMoment(etatTravail, {
        enSessionActive: false,
        maintenantMs: MIDI.getTime(),
        storage: storageTravail,
        etatBrut: etat,
      }),
    ).toBeNull();
  });

  it('السلسلة النوعية (serieux): فتح الصفحة أو الضغط على قبول لا يُحتسب يومًا أبدًا، والعمل المقاس فقط يثبّته', () => {
    const storage = creerStorageMemoire();
    const etatSansTravail = creerEtatBase({
      // حتى لو احتوى journal على تاريخ بلا أي عمل حقيقي مقاس
      journal: ['2026-05-10'],
    });

    // إصدار وقبول توصية فقط (نيّة بلا عمل)
    const rx = emettrePrescription('station_methodo', 1, MIDI.getTime(), storage);
    marquerAcceptee(rx.id, MIDI.getTime() + 1000, storage);

    const eAvant = assemblerEtatEleve(etatSansTravail, { maintenant: MIDI, storage });
    expect(eAvant.serieux).toBe(false);
    expect(eAvant.serieQualitative).toBe(0);
    expect(chargerPrescriptions(MIDI.getTime() + 2000, storage).liste[0].statut).toBe('acceptee');

    // أ) إتمام محطّة منهجية اليوم → يثبّت السلسلة النوعية
    const stMethodo = creerStorageMemoire();
    const m: EtatMethodoV3 = {
      ...etatMethodoVierge(),
      pochesReussies: Array.from({ length: 10 }, (_, i) => `p${i + 1}`),
      updatedAt: MIDI.getTime(),
    };
    stMethodo.setItem(CLE_METHODO_V3, JSON.stringify(m));
    const eMethodo = assemblerEtatEleve(creerEtatBase(), { maintenant: MIDI, storage: stMethodo });
    expect(eMethodo.serieux).toBe(true);
    expect(eMethodo.serieQualitative).toBe(1);

    // ب) إنهاء درس حقيقي اليوم + إغلاق التوصية بـ suivie → يثبّت السلسلة والحلقة المغلقة
    marquerSuivie(MIDI.getTime() + 5000, storage);
    const etatLecon = creerEtatBase({
      journal: ['2026-05-09', '2026-05-10'],
      progression: {
        lecon_transcription: {
          statut: 'terminee',
          phases: [1, 2, 3, 4, 5, 6],
          minutes: 15,
          repetitions: 1,
          intervalle: 1,
          facilite: 2.5,
          prochaineRevision: '2026-05-11',
        },
      },
    });
    const eLecon = assemblerEtatEleve(etatLecon, { maintenant: MIDI, storage });
    expect(eLecon.serieux).toBe(true);
    expect(eLecon.serieQualitative).toBe(2);
    expect(chargerPrescriptions(MIDI.getTime() + 6000, storage).liste[0].statut).toBe('suivie');

    // ج) انتهاء صلاحية التوصية المفتوحة تلقائيًا بعد 48 ساعة
    const stExp = creerStorageMemoire();
    const rxExp = emettrePrescription('station_methodo', 1, MIDI.getTime(), stExp);
    const regExp = chargerPrescriptions(MIDI.getTime() + EXPIRATION_PRESCRIPTION_MS + 1000, stExp);
    expect(regExp.liste.find((x) => x.id === rxExp.id)?.statut).toBe('expiree');
  });

  it('التصعيد بعد 3 تجاهلات (بطاقة 60 ثانية) ثم التقاعد النهائي للدافع بعد إخفاق رابع', () => {
    const storage = creerStorageMemoire();
    const etat = creerEtatBase();
    const etatEleve = assemblerEtatEleve(etat, { maintenant: MIDI, storage });
    let t = MIDI.getTime();

    // 3 تجاهلات متتالية لدافع `station_methodo`
    for (let i = 1; i <= 3; i++) {
      const rec = invitationDuMoment(etatEleve, {
        enSessionActive: false,
        maintenantMs: t,
        storage,
        etatBrut: etat,
      });
      expect(rec?.motif).toBe('station_methodo');
      const rx = emettrePrescription(rec!.motif, rec!.etapeEscalade, t, storage, rec!.cibleCle);
      marquerIgnoree(rx.id, t + 1000, storage);
      t += SILENCE_APRES_IGNORE_MS + 5000;
    }

    // بعد 3 تجاهلات → تتقلّص التوصية إلى إجراء مصغّر 60 ثانية (بطاقة واحدة)
    const recMicro = invitationDuMoment(etatEleve, {
      enSessionActive: false,
      maintenantMs: t,
      storage,
      etatBrut: etat,
    });
    expect(recMicro?.motif).toBe('station_methodo');
    expect(recMicro?.etapeEscalade).toBe(3);
    expect(recMicro?.microAction60s).toBe(true);
    expect(recMicro?.badgeDuree).toBe('60 ثا');

    // إخفاق رابع جديد → تقاعد نهائي لدافع `station_methodo`
    const rx4 = emettrePrescription(
      recMicro!.motif,
      recMicro!.etapeEscalade,
      t,
      storage,
      recMicro!.cibleCle,
    );
    marquerIgnoree(rx4.id, t + 1000, storage);
    t += SILENCE_APRES_IGNORE_MS + 5000;

    const regFinal = chargerPrescriptions(t, storage);
    expect(motifsRetires(regFinal)).toContain('station_methodo');

    const recApresRetrait = invitationDuMoment(etatEleve, {
      enSessionActive: false,
      maintenantMs: t,
      storage,
      etatBrut: etat,
    });
    expect(recApresRetrait?.motif).not.toBe('station_methodo');
  });

  it('يوجّه خطأ واحدًا فقط في kunz_error_log_v1 مباشرةً إلى المحطّة (01..04) أو درس الوحدة الدقيق', () => {
    const etat = creerEtatBase();

    // 1) خطأ تعليمة/فعل → المحطّة 01 (سرّ الـ 3 جيوب)
    const rConsigne = ciblerReparationErreur(creerErreur({ competence: 'consigne' }), etat);
    expect(rConsigne.cible).toEqual({
      kind: 'methodo',
      station: 'poches',
      titreStation: 'سرّ الـ 3 جيوب',
    });

    // 2) خطأ استغلال وثيقة / تحليل مقابل تفسير → المحطّة 02 (نفس القالب · 3 وحدات · تحليل وثيقة)
    const rDoc = ciblerReparationErreur(creerErreur({ competence: 'documents' }), etat);
    expect(rDoc.cible).toEqual({
      kind: 'methodo',
      station: 'squelette',
      titreStation: 'نفس القالب · 3 وحدات',
      mouleInitial: 'analyse_doc',
    });

    // 3) خطأ صياغة / كلمة ممنوعة → المحطّة 03 (قلم المصحّح الأحمر)
    const rStylo = ciblerReparationErreur(
      creerErreur({
        competence: 'documents',
        titre: 'كلمة ممنوعة في الصياغة',
        detail: 'استعملت عبارة عامة غير دقيقة',
      }),
      etat,
    );
    expect(rStylo.cible).toEqual({
      kind: 'methodo',
      station: 'stylo',
      titreStation: 'قلم المصحّح الأحمر',
    });

    // 4) خطأ نصّ علمي / مخطّط تحصيلي → المحطّة 04 (سرّ النصّ العلمي والمخطّط)
    const rTexte = ciblerReparationErreur(creerErreur({ competence: 'texte' }), etat);
    expect(rTexte.cible).toEqual({
      kind: 'methodo',
      station: 'texte_schema',
      titreStation: 'سرّ النصّ العلمي والمخطّط',
    });

    // 5) خطأ مفهوم بيولوجي في وحدة → الدرس الدقيق لتلك الوحدة في «الوحدات»
    const rUnite = ciblerReparationErreur(
      creerErreur({ competence: 'consigne', sourceType: 'unite', uniteId: 'u4' }),
      etat,
    );
    expect(rUnite.cible.kind).toBe('lecon');
    if (rUnite.cible.kind === 'lecon') {
      expect(rUnite.cible.uniteId).toBe('u4');
      expect(rUnite.cible.lessonId.length).toBeGreaterThan(0);
    }

    // التحقّق عبر المحرّك الكامل: خطأ واحد فقط يكفي لتغليب الأولوية 2 على التقدّم الطبيعي
    const storage = creerStorageMemoire();
    storage.setItem(
      CLE_ERROR_LOG,
      JSON.stringify([creerErreur({ competence: 'documents', uniteId: 'u3' })]),
    );
    const e = assemblerEtatEleve(etat, { maintenant: MIDI, storage });
    const rec = invitationDuMoment(e, {
      enSessionActive: false,
      maintenantMs: MIDI.getTime(),
      storage,
      etatBrut: etat,
    });
    expect(rec?.motif).toBe('fuite_erreur');
    expect(rec?.cible.kind).toBe('methodo');
    if (rec?.cible.kind === 'methodo') {
      expect(rec.cible.station).toBe('squelette');
    }
  });

  it('الأولوية 1 (عودة بعد غياب ≥ يومين) و الأولوية 3 (منهجية 100% ← ترتيب الوحدات ← حلقة باك) و الصدق المعلوماتي', () => {
    // 1) الصدق المعلوماتي: وحدة لم تُقَس أبدًا = «لم يبدأ» بلا أي نسبة مخترعة
    const stVide = creerStorageMemoire();
    const eVide = assemblerEtatEleve(creerEtatBase(), { maintenant: MIDI, storage: stVide });
    for (const d of eVide.diagnosticUnites) {
      expect(d.mesureReelle).toBe(false);
      expect(d.statut).toBe('non_commence');
      expect(d.libelleStatut).toBe(LIBELLE_STATUT_UNITE.non_commence);
      expect(d.scoreReelPct).toBeNull();
      expect(d.noteReelleSur20).toBeNull();
    }

    // 2) الأولوية 1: غياب ≥ يومين بعد نشاط سابق → قاعدة الدقيقتين (بطاقة استئناف واحدة)
    const etatAbsence = creerEtatBase({
      journal: ['2026-05-06'],
      progression: {
        lecon_transcription: {
          statut: 'terminee',
          phases: [1, 2, 3, 4, 5, 6],
          minutes: 15,
          repetitions: 1,
          intervalle: 1,
          facilite: 2.5,
          prochaineRevision: '2026-05-07',
        },
      },
    });
    const eAbs = assemblerEtatEleve(etatAbsence, { maintenant: MIDI, storage: stVide });
    expect(eAbs.joursSansTravail).toBe(4);
    const recAbs = invitationDuMoment(eAbs, {
      enSessionActive: false,
      maintenantMs: MIDI.getTime(),
      storage: stVide,
      etatBrut: etatAbsence,
    });
    expect(recAbs?.motif).toBe('reprise_2_jours');
    expect(recAbs?.badgeDuree).toBe('دقيقتان');

    // 3) الأولوية 3: عند إتمام المنهجية 100% (في يوم سابق) وتصنيف u3 كـ «ضعيف» → يقترح حلقة الباك الموافقة لـ u3
    const stDone = creerStorageMemoire();
    const hier = new Date(2026, 4, 9, 10, 0, 0).getTime();
    stDone.setItem(CLE_METHODO_V3, JSON.stringify(creerMethodoComplet(hier)));
    stDone.setItem(
      CLE_SCORES_BAC_EPISODES,
      JSON.stringify({
        '2026-1:e2': {
          sujetId: '2026-1',
          exercice: 2,
          note: 2,
          bareme: 7,
          coches: 2,
          totalIndicateurs: 7,
          majLe: '2026-05-09',
        },
      }),
    );
    const eProg = assemblerEtatEleve(creerEtatBase(), { maintenant: MIDI, storage: stDone });
    expect(eProg.methodo.pct).toBe(100);
    expect(eProg.diagnosticParUnite.u3.statut).toBe('faible');
    expect(eProg.unitePrioritaire.uniteId).toBe('u3');

    const recBac = invitationDuMoment(eProg, {
      enSessionActive: false,
      maintenantMs: MIDI.getTime(),
      storage: stDone,
      etatBrut: creerEtatBase(),
    });
    expect(recBac?.motif).toBe('epreuve_bac');
    expect(recBac?.cible.kind).toBe('bac');

    // التحقّق من ميزانية <= 35 كلمة في البطاقة
    const mots = `${recBac!.eyebrow} ${recBac!.badgeDuree} ${recBac!.titre} ${recBac!.corps} ${recBac!.libelleCta} لاحقًا`
      .trim()
      .split(/\s+/).length;
    expect(mots).toBeLessThanOrEqual(35);

    // التحقّق من رابط الإصلاح في شاشة حصيلة الباك
    expect(
      reparationBilanEpisodeBac({
        uniteId: 'u4',
        competenceDominante: 'documents',
        noteObtenue: 7,
        bareme: 7,
      }),
    ).toBeNull();
    const repBilan = reparationBilanEpisodeBac({
      uniteId: 'u4',
      competenceDominante: 'documents',
      noteObtenue: 4,
      bareme: 7,
    });
    expect(repBilan?.cible.kind).toBe('methodo');
  });
});
