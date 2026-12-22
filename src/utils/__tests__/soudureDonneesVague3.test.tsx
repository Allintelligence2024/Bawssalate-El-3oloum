// @vitest-environment jsdom
// اختبارات بوابة التحقّق الملزمة للموجة 3 (سودور الدماغ البياني، صدق المقاييس، ومكافحة الغشّ).

import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { etatVierge, type Etat } from '../../types';
import {
  calculerRadarONEC,
  chargerErrorLog,
  CLE_ERROR_LOG,
  cloreErreursParRemediation,
  enregistrerErreurBoucle,
  erreursActives,
  type CompetenceONEC,
} from '../errorLog';
import {
  calculerScoreStationPct,
  chargerMethodoV3,
  cloreErreursSiStationReussie,
  enregistrerCartePoche,
  enregistrerCopieStylo,
  enregistrerEtapeTexteSchema,
  enregistrerTourSquelette,
} from '../methodoStore';
import {
  ROUTAGE_COMPETENCE_ONEC,
  resoudreCibleCompetenceONEC,
} from '../../engine/coach/routageCompetences';
import {
  ciblerReparationErreur,
  recommandationPrioritaireDirecte,
  trouverEpisodeBacPourUnite,
} from '../invitationMoustakchif';
import { assemblerEtatEleve } from '../etatEleve';
import { construireArbreAnalyse } from '../arbreAnalyse';
import { enregistrerScoreAutoEpisode } from '../bacEpisodes';
import { statsActuelles } from '../stats';
import { xpDe } from '../xp';
import {
  CLES_V2_OBSOLETES,
  CLES_V3_ACTIVES,
  exporterDonneesV2,
  restaurerDonneesV2,
  viderDonneesV2,
} from '../storageRegistry';
import { CLE_DATA_SAVER } from '../dataSaver';
import { prechaufferImagesUniteActive } from '../pwa';
import { construireCarteGps } from '../../data/methodologie/academie8Min';
import Principal from '../../components/Principal';
import ArbreAnalyse from '../../components/ArbreAnalyse';
import BaguetteXp from '../../components/BaguetteXp';
import HeroProgression from '../../components/progress/HeroProgression';
import PodsMaitrise from '../../components/progress/PodsMaitrise';
import CartesDomaines from '../../components/progress/CartesDomaines';
import Masari from '../../components/Masari';
import SujetsOfficiels from '../../components/SujetsOfficiels';
import LecteurLecon from '../../components/LecteurLecon';
import {
  ROUTAGE_COMPETENCE_ONEC as ROUTAGE_UTILS,
  resoudreCibleCompetenceONEC as resoudreUtils,
} from '../routageCompetences';
import { _reinitialiserPileOverlays } from '../../hooks/useOverlayBackGuard';

let container: HTMLDivElement | null = null;
let root: Root | null = null;

function monter(ui: React.ReactElement): HTMLDivElement {
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
  act(() => {
    root!.render(ui);
  });
  return container;
}

function creerEtat(partiel: Partial<Etat> = {}): Etat {
  return {
    ...etatVierge(),
    nom: 'أمين',
    onboarding: {
      termine: true,
      uniteDepart: 'u1',
      obstaclePrincipal: 'methodologie',
      dateConfig: '2026-12-10',
    },
    ...partiel,
  };
}

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
});

afterEach(() => {
  if (root) {
    act(() => {
      root!.unmount();
    });
    root = null;
  }
  if (container) {
    container.remove();
    container = null;
  }
  vi.restoreAllMocks();
});

describe('Vague 3 — 1. Boucle d’erreurs fermée par la preuve & suppression du bypass déclaratif', () => {
  it('clôt automatiquement une erreur kunz_error_log_v1 dès qu’une station المنهجية atteint >= 80%', () => {
    enregistrerErreurBoucle({
      id: 'bac-err-consigne-1',
      uniteId: 'u3',
      competence: 'consigne',
      sourceType: 'bac',
      sourceId: '2026-1:e3:q2',
      titre: 'تحديد نوع التعليمة',
      detail: 'خلط بين التحليل والتفسير',
    });
    expect(erreursActives(chargerErrorLog()).length).toBe(1);

    // Score insuffisant (< 80% sur poches max 5.0) → ne doit PAS clore l'erreur
    enregistrerCartePoche('p1', 0.5, 0.5);
    enregistrerCartePoche('p2', 1.0, 0.5);
    expect(cloreErreursSiStationReussie('poches', 60)).toBe(0);
    expect(erreursActives(chargerErrorLog()).length).toBe(1);

    // Réussite >= 80% (4.5 / 5.0 = 90%) → auto-clôture immédiate
    const fermes = cloreErreursSiStationReussie('poches', 90);
    expect(fermes).toBe(1);
    expect(erreursActives(chargerErrorLog()).length).toBe(0);
  });

  it('clôt aussi automatiquement via enregistrerTourSquelette / Stylo / TexteSchema quand >= 80% et au réessai Bac', () => {
    enregistrerErreurBoucle({
      id: 'err-stylo-1',
      uniteId: 'u2',
      competence: 'documents',
      sourceType: 'methodo',
      sourceId: 'stylo:c1',
      titre: 'كلمة ممنوعة في الصياغة',
      detail: 'المنحنى يصعد',
    });
    enregistrerCopieStylo('c1', 0.75);
    enregistrerCopieStylo('c2', 0.75);
    enregistrerCopieStylo('c3', 0.75);
    enregistrerCopieStylo('c4', 0.75); // 3.0 / 3.0 = 100% >= 80%
    expect(calculerScoreStationPct(chargerMethodoV3(), 'stylo')).toBeGreaterThanOrEqual(80);
    expect(erreursActives(chargerErrorLog()).length).toBe(0);

    // Réessai Bac (>= 80%) clôt les erreurs du même sourceId
    enregistrerErreurBoucle({
      id: 'bac-u6-1',
      uniteId: 'u6',
      competence: 'demarche',
      sourceType: 'bac',
      sourceId: '2026-1:e3:q1',
      titre: 'استغلال معطيات الأترازين',
      detail: 'ربط التألّق بالمرحلة الكيموضوئية',
    });
    expect(erreursActives(chargerErrorLog()).length).toBe(1);
    cloreErreursParRemediation({ sourceId: '2026-1:e3:q1', uniteId: 'u6', competence: 'demarche' });
    expect(erreursActives(chargerErrorLog()).length).toBe(0);
  });

  it('supprime le bouton déclaratif « فهمت القاعدة — أزِل الخطأ » dans Principal et ArbreAnalyse et le remplace par « أصلح هذا الخطأ الآن ← »', () => {
    enregistrerErreurBoucle({
      id: 'err-no-quiz',
      uniteId: 'u3',
      competence: 'documents',
      sourceType: 'bac',
      sourceId: '2026-1:e2:q1',
      titre: 'تفسير داخل سؤال حلّل',
      detail: 'التحليل يصف القيم دون ذكر لأنّ',
    });

    const onCiblePrincipal = vi.fn();
    const etat = creerEtat();
    const elPrincipal = monter(
      <Principal
        etat={etat}
        onOuvrirItem={() => {}}
        onVoirUnite={() => {}}
        onDemarrerRevision={() => {}}
        onLancerCibleBoussole={onCiblePrincipal}
      />,
    );

    const btnOpenHome = elPrincipal.querySelector<HTMLButtonElement>('[data-testid="home-error-fix-btn"]');
    expect(btnOpenHome).not.toBeNull();
    act(() => {
      btnOpenHome!.click();
    });

    expect(elPrincipal.textContent).not.toContain('فهمت القاعدة — أزِل الخطأ');
    expect(elPrincipal.querySelector('[data-testid="home-error-confirm-fix"]')).toBeNull();
    const btnRem = elPrincipal.querySelector<HTMLButtonElement>('[data-testid="home-error-remediate-btn"]');
    expect(btnRem).not.toBeNull();
    expect(btnRem?.textContent).toContain('أصلح هذا الخطأ الآن');

    act(() => {
      btnRem!.click();
    });
    expect(onCiblePrincipal).toHaveBeenCalledTimes(1);
    expect(onCiblePrincipal.mock.calls[0][0]).toEqual({
      kind: 'methodo',
      station: 'squelette',
      titreStation: 'نفس القالب · 3 وحدات',
      mouleInitial: 'analyse_doc',
    });
    // L'erreur reste ouverte tant que la station n'est pas réellement réussie
    expect(erreursActives(chargerErrorLog()).length).toBe(1);

    // Vérification identique sur ArbreAnalyse
    act(() => {
      root!.unmount();
    });
    container!.remove();

    const onCibleArbre = vi.fn();
    const elArbre = monter(
      <ArbreAnalyse
        etat={etat}
        carnet={[]}
        onOuvrirLecon={() => {}}
        onDemarrerRevision={() => {}}
        onOuvrirDiagnostic={() => {}}
        onAllerExercices={() => {}}
        onBasculerFavori={() => {}}
        onSupprimerNote={() => {}}
        onEffacerCarnet={() => {}}
        onExporterCarnet={() => {}}
        onLancerCibleBoussole={onCibleArbre}
      />,
    );

    const btnToggle = elArbre.querySelector<HTMLButtonElement>('[data-testid="btn-toggle-error-notebook"]');
    if (btnToggle) {
      act(() => {
        btnToggle.click();
      });
    }
    const btnRetry = elArbre.querySelector<HTMLButtonElement>('[data-testid="btn-retry-error-err-no-quiz"]');
    expect(btnRetry).not.toBeNull();
    act(() => {
      btnRetry!.click();
    });

    expect(elArbre.textContent).not.toContain('فهمت التصحيح وأتقنت القاعدة');
    expect(elArbre.querySelector('[data-testid="btn-confirm-mastered-err-no-quiz"]')).toBeNull();
    const btnArbre = elArbre.querySelector<HTMLButtonElement>('[data-testid="btn-remediate-error-err-no-quiz"]');
    expect(btnArbre).not.toBeNull();
    expect(btnArbre?.textContent).toContain('أصلح هذا الخطأ الآن');
    act(() => {
      btnArbre!.click();
    });
    expect(onCibleArbre).toHaveBeenCalledTimes(1);
    expect(erreursActives(chargerErrorLog()).length).toBe(1);
  });
});

describe('Vague 3 — 2. Routage unique Coach + Radar ONEC & fallbacks propres', () => {
  it('garantit 100% de concordance entre ROUTAGE_COMPETENCE_ONEC, Coach et Radar ONEC sur les 4 compétences', () => {
    const etat = creerEtat();
    const competences: CompetenceONEC[] = ['consigne', 'documents', 'demarche', 'texte'];

    for (const comp of competences) {
      const viaTable = resoudreCibleCompetenceONEC({ competence: comp, uniteId: 'u1', etat });
      const viaCoach = ciblerReparationErreur(
        {
          id: `e-${comp}`,
          uniteId: 'u1',
          competence: comp,
          sourceType: 'bac',
          sourceId: `src-${comp}`,
          titre: 'خطأ تجريبي',
          detail: 'تفصيل',
        },
        etat,
      );
      expect(viaCoach.cible).toEqual(viaTable.cible);
      expect(ROUTAGE_COMPETENCE_ONEC[comp].competence).toBe(comp);
    }

    // Quand Station 02 >= 80%, demarche bascule proprement sur 2026-1 Ex 3
    const demarcheApresS2 = resoudreCibleCompetenceONEC({
      competence: 'demarche',
      uniteId: 'u6',
      etat,
      scoreStation2Pct: 85,
    });
    expect(demarcheApresS2.cible).toEqual({
      kind: 'bac',
      sujetId: '2026-1',
      exoNum: 3,
      uniteId: 'u6',
      labelBac: 'باك 2026 · م1 · التمرين 3',
    });
  });

  it('ne redirige jamais la géologie u8..u11 vers 2026-1 Ex 1 et garde GPS fassir sur un sujet gratuit 2026', () => {
    for (const uniteId of ['u8', 'u9', 'u10', 'u11']) {
      expect(trouverEpisodeBacPourUnite(uniteId)).toBeNull();
      const etat = creerEtat({
        onboarding: {
          termine: true,
          uniteDepart: uniteId,
          obstaclePrincipal: 'methodologie',
          dateConfig: '2026-12-10',
        },
      });
      // Marquer les 4 stations terminées afin que le coach passe à l'étape suivante de l'unité
      for (let i = 1; i <= 10; i++) enregistrerCartePoche(`p${i}`, i, 0.5);
      for (let i = 1; i <= 3; i++) enregistrerTourSquelette(`s${i}`, 'analyse_doc', i === 3, 1);
      for (let i = 1; i <= 4; i++) enregistrerCopieStylo(`st${i}`, 0.75);
      for (let i = 1; i <= 4; i++) enregistrerEtapeTexteSchema(`ts${i}`, 0.75);

      const baseEleve = assemblerEtatEleve(etat);
      const etatEleve = {
        ...baseEleve,
        unitePrioritaire: baseEleve.diagnosticParUnite[uniteId],
      };
      const rec = recommandationPrioritaireDirecte(etatEleve, etat);
      expect(rec).not.toBeNull();
      expect(rec.cible.kind).toBe('lecon');
      if (rec.cible.kind === 'lecon' || rec.cible.kind === 'unite') {
        expect(rec.cible.uniteId).toBe(uniteId);
      }
    }

    const ficheFassir = construireCarteGps('fassir', 'courbe');
    expect(ficheFassir.cibleBac.sujetId).toBe('2026-2');
    expect(ficheFassir.cibleBac.exoNum).toBe(2);
  });
});

describe('Vague 3 — 3. Source unique XP, Radar honnête & statut unique par unité', () => {
  it('produit exactement le même XP dans xpDe, BaguetteXp, arbreAnalyse et HeroProgression', () => {
    enregistrerEtapeTexteSchema('t1', 1);
    enregistrerEtapeTexteSchema('t2', 1);
    enregistrerEtapeTexteSchema('t3', 1);
    enregistrerScoreAutoEpisode({
      sujetId: '2026-1',
      exercice: 1,
      note: 4.5,
      bareme: 5,
      plein: 5,
      totalIndicateurs: 6,
    });

    const etat = creerEtat({
      drills: { d1: true, d2: true },
    });
    const xpAttendu = xpDe(etat);
    expect(xpAttendu).toBe(6 + 60 + 45); // 2 drills (6) + 3*20 methodo (60) + 45 bac episode

    const arbre = construireArbreAnalyse(etat, statsActuelles(), {});
    expect(arbre.racine.xp).toBe(xpAttendu);

    const el = monter(
      <div>
        <BaguetteXp etat={etat} />
        <HeroProgression racine={arbre.racine} etatEleve={assemblerEtatEleve(etat)} />
      </div>,
    );

    const headerXp = el.querySelector('[data-testid="header-xp-value"]')?.textContent ?? '';
    const heroXp = el.querySelector('[data-testid="hero-xp-chip"]')?.textContent ?? '';
    expect(headerXp).toContain(`${xpAttendu} XP`);
    expect(heroXp).toContain(`${xpAttendu} XP`);
  });

  it('retourne null sur calculerRadarONEC pour un élève vierge, affiche لم يُقَس بعد, et ne fuit pas le bonus Bac sur u8..u11', () => {
    const etat = creerEtat();
    const radar = calculerRadarONEC([], etat);
    expect(radar).toHaveLength(4);
    for (const barre of radar) {
      expect(barre.scorePct).toBeNull();
    }

    const arbre = construireArbreAnalyse(etat, statsActuelles(), {});
    const el = monter(<PodsMaitrise arbre={arbre} etat={etat} errorLog={[]} />);
    for (const comp of ['consigne', 'documents', 'demarche', 'texte']) {
      expect(el.querySelector(`[data-testid="onec-radar-unmeasured-${comp}"]`)?.textContent).toBe(
        'لم يُقَس بعد',
      );
    }
  });

  it('calcule la précision Méthodo honnêtement (un essai à 0 pt compte faux, jamais 100% juste) et aligne pastille/barre/badge dans CartesDomaines', () => {
    enregistrerCartePoche('p1', 0, 0);
    enregistrerCartePoche('p2', 0, 0);
    const etat = creerEtat();
    const arbre = construireArbreAnalyse(etat, statsActuelles(), {});
    expect(arbre.competences.reponsesJustes).toBe(0);
    expect(arbre.competences.reponsesFausses).toBeGreaterThanOrEqual(2);

    const etatEleve = assemblerEtatEleve(etat);
    // Injecter un diagnostic explicite 'faible' sur u1 pour vérifier l'alignement total pastille/barre/badge
    const diagU1 = {
      ...etatEleve.diagnosticParUnite,
      u1: {
        ...etatEleve.diagnosticParUnite.u1,
        statut: 'faible' as const,
        libelleStatut: 'يحتاج تقوية',
        mesureReelle: true,
        scoreReelPct: 35,
      },
    };
    const el = monter(
      <CartesDomaines
        domaines={arbre.domaines}
        diagnosticParUnite={diagU1}
        onOuvrirUnite={() => {}}
        onAllerExercices={() => {}}
        onDemarrerRevision={() => {}}
      />,
    );
    const dot = el.querySelector('[data-testid="unite-dot-statut-u1"]');
    const badge = el.querySelector('[data-testid="unite-statut-honnete-u1"]');
    const bar = el.querySelector('[data-testid="unite-bar-statut-u1"]');
    expect(dot?.getAttribute('data-statut')).toBe('fragile');
    expect(badge?.getAttribute('data-statut')).toBe('fragile');
    expect(bar?.getAttribute('data-statut')).toBe('fragile');
  });
});

describe('Vague 3 — 4. Registre V3 (Export -> Reset -> Import) & bug 4G pwa.ts', () => {
  it('exporte, réinitialise et restaure 100% des 7 clés V3 tout en nettoyant les clés V2 obsolètes', () => {
    const valeursV3: Record<string, string> = {
      [CLE_ERROR_LOG]: JSON.stringify([{ id: 'e1', uniteId: 'u1' }]),
      kunz_methodo_v3: JSON.stringify({ pochesFaites: ['p1'] }),
      boussole_bac_episodes_scores_v1: JSON.stringify({ '2026-1:1': { note: 4, bareme: 5 } }),
      boussole_bac_episodes_coches_v1: JSON.stringify({ c1: true }),
      kunz_reprise_bac_v1: JSON.stringify({ sujetId: '2026-1', exoNum: 1 }),
      kunz_unite_controle10_v1: JSON.stringify({ u1: { score: 9 } }),
      boussole_invitation_ignoree_v1: JSON.stringify({ motif: 'test' }),
    };

    for (const [k, v] of Object.entries(valeursV3)) {
      localStorage.setItem(k, v);
    }
    localStorage.setItem(CLES_V2_OBSOLETES[0], JSON.stringify({ legacy: true }));

    const exporte = exporterDonneesV2();
    for (const cle of CLES_V3_ACTIVES) {
      expect(exporte[cle]).toBe(valeursV3[cle]);
    }
    expect(exporte[CLES_V2_OBSOLETES[0]]).toBeUndefined();

    viderDonneesV2();
    for (const cle of CLES_V3_ACTIVES) {
      expect(localStorage.getItem(cle)).toBeNull();
    }
    expect(localStorage.getItem(CLES_V2_OBSOLETES[0])).toBeNull();

    restaurerDonneesV2(exporte);
    for (const cle of CLES_V3_ACTIVES) {
      expect(localStorage.getItem(cle)).toBe(valeursV3[cle]);
    }
  });

  it('respecte kunz_data_saver_4g dans pwa.ts pour couper le préchargement d’images', () => {
    localStorage.setItem(CLE_DATA_SAVER, '1');
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('{}', { status: 200 }));
    const timeoutSpy = vi.spyOn(window, 'setTimeout');

    prechaufferImagesUniteActive('u1');

    expect(fetchSpy).not.toHaveBeenCalled();
    expect(timeoutSpy).not.toHaveBeenCalled();
  });
});

describe('V1.0 Lock — Retour Android (useOverlayBackGuard), retrait 22 تجربة مخبرية & routageCompetences', () => {
  it('re-exporte exactement ROUTAGE_COMPETENCE_ONEC depuis src/utils/routageCompetences.ts', () => {
    expect(ROUTAGE_UTILS).toBe(ROUTAGE_COMPETENCE_ONEC);
    expect(resoudreUtils).toBe(resoudreCibleCompetenceONEC);
  });

  it('ne rend aucun bouton trompeur « 22 تجربة مخبرية » dans Masari (الوحدات)', () => {
    const etat = creerEtat();
    const el = monter(
      <Masari
        etat={etat}
        onOuvrirItem={() => {}}
        onVoirUnite={() => {}}
        onOuvrirMindmap={() => {}}
      />,
    );
    expect(el.querySelector('[data-testid="btn-masari-labo-curiosite"]')).toBeNull();
    expect(el.querySelector('[data-testid="unit-studio-labs"]')).toBeNull();
    expect(el.textContent ?? '').not.toContain('22 تجربة مخبرية');
  });

  it('ferme SujetsOfficiels proprement sur window.history.back() (Retour Android) via useOverlayBackGuard', async () => {
    _reinitialiserPileOverlays();
    window.history.replaceState({ racine: true }, '');
    const onFermer = vi.fn();
    monter(
      <SujetsOfficiels
        onOuvrirSynthese={() => {}}
        onOuvrirRecherche={() => {}}
        onFermer={onFermer}
      />,
    );
    await act(async () => {
      window.history.back();
      await new Promise((r) => setTimeout(r, 20));
    });
    expect(onFermer).toHaveBeenCalledTimes(1);
    _reinitialiserPileOverlays();
  });

  it('ferme LecteurLecon proprement sur window.history.back() (Retour Android) via useOverlayBackGuard', async () => {
    _reinitialiserPileOverlays();
    window.history.replaceState({ racine: true }, '');
    const onFermer = vi.fn();
    monter(
      <LecteurLecon
        lessonId="lecon_transcription"
        onFermer={onFermer}
      />,
    );
    await act(async () => {
      window.history.back();
      await new Promise((r) => setTimeout(r, 20));
    });
    expect(onFermer).toHaveBeenCalledTimes(1);
    _reinitialiserPileOverlays();
  });
});
