// src/utils/v4Subtraction.node-test.ts
// اختبارات سبرينت التخفيف V4 (node:test):
//   1. خلوّ الواجهة من الاستعارات المعقّدة والفقرات الدفاعية الطويلة
//   2. إيجاز نصوص «حصّة اليوم» التكيّفية عبر جميع حالات الطاقة
//   3. نظافة المستودع: حذف المكوّنات القديمة الميتة وإدراج مجلدات التدقيق في .gitignore

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { UNITE_PAR_ID } from '../data/programme';
import type { Etat } from '../types';
import { calculerSessionJour } from './moteurSessionJour';

function sansCommentaires(src: string): string {
  return src
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .split('\n')
    .filter((l) => !l.trimStart().startsWith('//'))
    .join('\n');
}

function lireCode(chemin: string): string {
  return sansCommentaires(readFileSync(new URL(`../../${chemin}`, import.meta.url), 'utf8'));
}

function etatBase(): Etat {
  return {
    version: 2,
    nom: 'أمين',
    progression: {},
    jalons: {},
    journal: [],
    minutesTotales: 0,
    revisions: 0,
    seancesComptees: 0,
    notes: [],
  };
}

describe('Sprint V4 — Copy-Diet & Plain Bac Arabic', () => {
  const ecransPrincipaux = [
    'src/components/Principal.tsx',
    'src/components/Masari.tsx',
    'src/components/Tadarobati.tsx',
    'src/components/SalleExamen.tsx',
    'src/components/ExamenReadiness.tsx',
    'src/components/Ana.tsx',
    'src/components/ArbreAnalyse.tsx',
    'src/components/ReglagesParcours.tsx',
    'src/components/methodologie/CarnetPocheMethodo.tsx',
    'src/components/methodologie/MethodeExpressPanel.tsx',
    'src/components/methodologie/GpsCopieSheet.tsx',
    'src/components/methodologie/Module3Poches.tsx',
    'src/components/methodologie/ModuleSquelette3Unites.tsx',
    'src/components/methodologie/ModuleStyloRouge.tsx',
    'src/components/methodologie/ModuleTexteEtSchema.tsx',
  ];

  const expressionsBannies = [
    'شجرة تحليل أدائك',
    'الرباعي المقدّس',
    'الأفعال الحِربائية',
    'جسر الورقة',
    'مختبر الفضول',
    'تريد دليلًا ملموسًا',
    'الهدف لا يُقاس ولا يُقارن',
    'تحليل ذاتي بلا مقارنة بأحد',
  ];

  it('aucune expression jargonneuse ou paragraphe défensif ne subsiste dans les écrans V4', () => {
    for (const fichier of ecransPrincipaux) {
      const contenu = lireCode(fichier);
      for (const expr of expressionsBannies) {
        assert.equal(
          contenu.includes(expr),
          false,
          `${fichier} contient encore l'expression bannie « ${expr} »`,
        );
      }
    }
  });

  it('calculerSessionJour produit des sous-titres courts (<= 85 caractères) pour les 3 niveaux d’énergie', () => {
    const u3 = UNITE_PAR_ID['u3'];
    const energies = ['fatigue', 'moyen', 'forme'] as const;
    for (const energie of energies) {
      const session = calculerSessionJour({
        energie,
        uniteLycee: u3,
        etat: etatBase(),
      });
      assert.ok(
        session.sousTitre.length > 0 && session.sousTitre.length <= 85,
        `sousTitre trop long (${session.sousTitre.length}) pour ${energie}: ${session.sousTitre}`,
      );
      assert.ok(
        session.libelleBouton.length <= 35,
        `libelleBouton trop long (${session.libelleBouton.length}) pour ${energie}`,
      );
    }
  });
});

describe('Sprint V4 — Hygiène du dépôt', () => {
  const composantsSupprimes = [
    'src/components/BandeauConseilRubrique.tsx',
    'src/components/CarteBadges.tsx',
    'src/components/CarteBoucliersSM2.tsx',
    'src/components/CarteDefi.tsx',
    'src/components/CarteDiagnosticFavoris.tsx',
    'src/components/CarteExamens.tsx',
    'src/components/CarteForcesFaiblesses.tsx',
    'src/components/CarteMesurePilote.tsx',
    'src/components/CarteStats.tsx',
    'src/components/CarteTropheesTactiques.tsx',
    'src/components/Fetes.tsx',
    'src/components/LaboratoireCuriosite.tsx',
    'src/data/methodologie/exercicesUnite1.ts',
    'src/data/methodologie/verbesEtMethodes.ts',
  ];

  it('les composants et fichiers morts sont bien supprimés', () => {
    for (const fichier of composantsSupprimes) {
      assert.equal(
        existsSync(new URL(`../../${fichier}`, import.meta.url)),
        false,
        `${fichier} aurait dû être supprimé`,
      );
    }
  });

  it('.gitignore exclut .aistudio/, audit-reports/ et .playwright-cli/', () => {
    const gi = readFileSync(new URL('../../.gitignore', import.meta.url), 'utf8');
    assert.ok(gi.includes('.aistudio/'));
    assert.ok(gi.includes('audit-reports/'));
    assert.ok(gi.includes('.playwright-cli/'));
  });
});
