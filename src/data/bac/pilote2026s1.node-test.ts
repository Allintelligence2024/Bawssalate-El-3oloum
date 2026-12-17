// اختبارات التحقّق الصارم من الموضوع الرائد 2026-1 — محرّك البوصلة الخفيف (3 حركات فقط).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import type { ExerciceOfficiel, SujetOfficiel } from '../sujetsOfficiels';
import { SUJETS_PUBLIES } from './publies';
import { construireGrille025Exercice, calculerScoreGrille025 } from './microTachesBac';
import { figuresPublieesDe } from '../figuresSujetsPublies';
import { PILOTE_2026_1 } from './pilote2026s1';
import type { GesteConfig } from '../../components/bac/gestes/types';

function compterMotsArabes(texte: string): number {
  const tokens = texte
    .replace(/[·•–—:()،.؟!«»✓✕←→/[\]]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter((t) => /[\u0600-\u06FF]/.test(t));
  return tokens.length;
}

function motsMaxParCarteActive(g: GesteConfig, questionLabel: string): number {
  const entete = `الخطوة 1 من 4 ${questionLabel} ${g.titre} من أين أبدأ؟ ${g.consigne}`;
  if (g.kind === 'trier') {
    return Math.max(
      ...g.items.map((it) => compterMotsArabes(`${entete} ${it.texte} ${g.colA} ${g.colB}`)),
    );
  }
  if (g.kind === 'ordonner') {
    const tout = [
      ...g.items.map((it) => it.texte),
      ...(g.distractors ?? []).map((d) => d.texte),
    ].join(' ');
    return compterMotsArabes(`${entete} ${tout}`);
  }
  if (g.banque) {
    const tout = [
      ...g.banque.segments,
      ...g.banque.bonnes,
      ...g.banque.distracteurs,
    ].join(' ');
    return compterMotsArabes(`${entete} ${tout}`);
  }
  return Math.max(
    ...g.trous.map((t) =>
      compterMotsArabes(
        `${entete} ${t.etiquette ?? ''} ${t.avant ?? ''} ${t.apres ?? ''} ${t.options.join(' ')}`,
      ),
    ),
  );
}

describe('Pilote BAC 2026-1 — Moteur Boussole Ultra-Léger (3 gestes uniquement)', () => {
  it('chaque composant de geste dans src/components/bac/gestes/ respecte <= 170 lignes et zéro drag-and-drop', () => {
    const fichiers = ['GesteTrier.tsx', 'GesteOrdonner.tsx', 'GesteCompleter.tsx'];
    for (const nom of fichiers) {
      const contenu = readFileSync(
        new URL(`../../components/bac/gestes/${nom}`, import.meta.url),
        'utf8',
      );
      const nbLignes = contenu.split('\n').length;
      assert.ok(nbLignes <= 170, `${nom} dépasse 170 lignes (${nbLignes})`);
      assert.equal(contenu.includes('draggable'), false, `${nom} ne doit pas utiliser drag-and-drop`);
      assert.equal(contenu.includes('onDragStart'), false, `${nom} ne doit pas utiliser drag-and-drop`);
      assert.equal(contenu.includes('الميكرو-مهمة'), false, `${nom} contient le jargon interdit`);
    }
  });

  it('couvre exactement les 3 exercices de 2026-1 avec chaînes à distracteurs, banque partagée et <= 65 mots/carte', () => {
    const gestesUtilises = new Set<string>();
    let nbChainesDistracteurs = 0;
    let nbBanquesPartagees = 0;
    const sujet: SujetOfficiel | undefined = SUJETS_PUBLIES.find((s) => s.id === '2026-1');
    if (!sujet) throw new Error('Sujet 2026-1 introuvable');

    for (const exoNum of [1, 2, 3] as const) {
      const spec = PILOTE_2026_1[exoNum];
      assert.ok(spec, `Spec pilote manquante pour 2026-1 Ex${exoNum}`);
      const exOfficiel: ExerciceOfficiel | undefined = sujet.exercices.find(
        (e) => e.numero === exoNum,
      );
      if (!exOfficiel) throw new Error(`Ex${exoNum} introuvable dans 2026-1`);
      const nbConsignes: number = exOfficiel.parties.reduce(
        (acc: number, p) => acc + p.consignes.length,
        0,
      );
      assert.equal(
        spec.questions.length,
        nbConsignes,
        `Ex${exoNum} doit couvrir toutes les consignes (${nbConsignes})`,
      );

      for (const q of spec.questions) {
        if (q.points <= 1.5) {
          assert.ok(
            q.gestes.length >= 1 && q.gestes.length <= 2,
            `Question courte ${q.id} (${q.points}ن) doit avoir 1 à 2 gestes`,
          );
        } else {
          assert.ok(
            q.gestes.length >= 2 && q.gestes.length <= 3,
            `Question lourde ${q.id} (${q.points}ن) doit avoir 2 à 3 gestes`,
          );
          assert.equal(q.pauseMentale, true, `Question lourde ${q.id} doit activer pauseMentale`);
        }

        for (const g of q.gestes) {
          gestesUtilises.add(g.kind);
          const maxMots = motsMaxParCarteActive(g, q.label);
          assert.ok(
            maxMots <= 65,
            `Carte active ${g.id} dépasse 65 mots arabes (${maxMots} mots)`,
          );
          assert.equal(
            JSON.stringify(g).includes('الميكرو-مهمة'),
            false,
            `Jargon interdit détecté dans ${g.id}`,
          );

          if (g.kind === 'trier') {
            for (const it of g.items) {
              assert.ok(it.whyAr.trim().length >= 12, `whyAr manquant sur ${g.id}/${it.id}`);
            }
          } else if (g.kind === 'ordonner') {
            assert.ok(g.items.length >= 3, `GesteOrdonner ${g.id} doit avoir >= 3 étapes`);
            if (g.distractors && g.distractors.length >= 1) {
              nbChainesDistracteurs += 1;
              for (const d of g.distractors) {
                assert.ok(d.whyAr.trim().length >= 12, `whyAr manquant sur distracteur ${g.id}/${d.id}`);
              }
            }
            for (const it of g.items) {
              assert.ok(it.whyAr.trim().length >= 12, `whyAr manquant sur ${g.id}/${it.id}`);
            }
          } else if (g.banque) {
            nbBanquesPartagees += 1;
            assert.equal(
              g.banque.segments.length,
              g.banque.bonnes.length + 1,
              `segments doit avoir bonnes.length + 1 dans ${g.id}`,
            );
            assert.ok(
              g.banque.bonnes.length >= 2 && g.banque.bonnes.length <= 3,
              `banque ${g.id} doit avoir 2 à 3 trous`,
            );
            const totalBanque = g.banque.bonnes.length + g.banque.distracteurs.length;
            assert.ok(
              totalBanque >= 5 && totalBanque <= 6,
              `banque ${g.id} doit avoir 5 à 6 mots-clés (${totalBanque})`,
            );
            for (const d of g.banque.distracteurs) {
              assert.ok(
                g.banque.whyAr[d] && g.banque.whyAr[d].trim().length >= 10,
                `whyAr manquant pour le distracteur « ${d} » dans ${g.id}`,
              );
            }
          } else {
            for (const t of g.trous) {
              assert.ok(t.options.includes(t.bonne), `Bonne réponse absente des options dans ${g.id}/${t.id}`);
              for (const opt of t.options) {
                if (opt === t.bonne) continue;
                assert.ok(
                  t.whyAr[opt] && t.whyAr[opt].trim().length >= 10,
                  `whyAr manquant pour le distracteur « ${opt} » dans ${g.id}/${t.id}`,
                );
              }
            }
          }
        }
      }
    }

    assert.equal(gestesUtilises.has('trier'), true, 'GesteTrier non utilisé');
    assert.equal(gestesUtilises.has('ordonner'), true, 'GesteOrdonner non utilisé');
    assert.equal(gestesUtilises.has('completer'), true, 'GesteCompleter non utilisé');
    assert.ok(nbChainesDistracteurs >= 4, `Au moins 4 chaînes avec distracteurs attendues (${nbChainesDistracteurs})`);
    assert.ok(nbBanquesPartagees >= 6, `Au moins 6 banques partagées attendues (${nbBanquesPartagees})`);
  });

  it('garantit 5 + 7 + 8 = 20 / 20 (écart 0.00), max(critère) <= 0.75 ن, zéro piège générique et zéro document manquant', () => {
    const sujet = SUJETS_PUBLIES.find((s) => s.id === '2026-1')!;
    const figs = figuresPublieesDe('2026-1');
    const attendus: Record<1 | 2 | 3, number> = { 1: 5, 2: 7, 3: 8 };
    let total20 = 0;

    for (const ex of sujet.exercices) {
      const figsEx = figs.filter((f) => f.cle.includes(`-e${ex.numero}-`));
      assert.ok(figsEx.length >= 1, `Aucun document visuel pour 2026-1 Ex${ex.numero}`);

      const grille = construireGrille025Exercice(sujet, ex);
      const toutesCoches: Record<string, boolean> = {};
      for (const sec of grille.sections) {
        for (const q of sec.questions) {
          assert.equal(q.piege.includes('الدواء يقتل البكتيريا'), false, `Piège générique sur ${q.cle}`);
          assert.equal(q.piege.includes('اسم البروتين/الدواء/الطفرة'), false, `Piège générique sur ${q.cle}`);
          let sumQ = 0;
          for (const crit of q.criteres) {
            assert.ok(
              crit.points <= 0.75,
              `Critère trop gros (> 0.75 ن) sur ${q.cle}: ${crit.points} ن`,
            );
            sumQ = Math.round((sumQ + crit.points) * 4) / 4;
            toutesCoches[crit.id] = true;
          }
          assert.equal(sumQ, q.pointsMax, `Somme des critères ${sumQ} != ${q.pointsMax} sur ${q.cle}`);
        }
      }
      const scoreVide = calculerScoreGrille025(grille, {});
      assert.equal(scoreVide.noteObtenue, 0, `Score initial non nul sur Ex${ex.numero}`);
      const score = calculerScoreGrille025(grille, toutesCoches);
      assert.equal(
        score.noteObtenue,
        attendus[ex.numero],
        `Somme 0.25 ن incorrecte pour Ex${ex.numero}: ${score.noteObtenue} != ${attendus[ex.numero]}`,
      );
      total20 += score.noteObtenue;
    }

    assert.equal(Math.abs(total20 - 20), 0, `Total 2026-1 = ${total20} (attendu 20.00, écart 0.00)`);
  });
});
