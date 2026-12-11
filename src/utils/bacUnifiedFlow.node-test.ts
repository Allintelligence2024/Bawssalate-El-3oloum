// src/utils/bacUnifiedFlow.node-test.ts
// اختبارات سبرينت تبسيط قسم «الباك» وتوحيد شاشة الموضوع (القوانين الخمسة الإلزامية).

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { construireDonneesBoussole } from '../components/BoussoleAideSheet';

function lireSansCommentaires(chemin: string): string {
  return readFileSync(new URL(`../../${chemin}`, import.meta.url), 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .split('\n')
    .filter((l) => !l.trimStart().startsWith('//'))
    .join('\n');
}

describe('Unified BAC Flow — Five Mandatory Laws', () => {
  it('Law 1: single unified solving flow (no dual mode switcher, BacPasAPas deleted)', () => {
    assert.equal(
      existsSync(new URL('../components/BacPasAPas.tsx', import.meta.url)),
      false,
      'BacPasAPas.tsx must be deleted',
    );
    const sujetsSrc = lireSansCommentaires('src/components/SujetsOfficiels.tsx');
    assert.equal(sujetsSrc.includes('تدريب البوصلة'), false);
    assert.equal(sujetsSrc.includes('ورقة الموضوع'), false);
    assert.ok(sujetsSrc.includes('sujets-exo-bar'), 'Exercise pill bar missing');
    assert.ok(sujetsSrc.includes('sujets-peek-all-btn'), 'All-questions peek toggle missing');

    const figSrc = lireSansCommentaires('src/components/FigureSujet.tsx');
    assert.equal(figSrc.includes('تلميح قراءة الوثيقة'), false, 'Spoiler caption under figure must be deleted');
    assert.ok(figSrc.includes('zoomOuvert'), 'Tap-to-zoom modal missing on FigureSujet');
  });

  it('Law 2: Bawssala is a 1-tap collapsed helper sheet with <= 3 steps and 1 trap', () => {
    const data = construireDonneesBoussole('حلِّل', 'حلّل منحنيات الوثيقة (1) ثمّ استنتج تأثير المادة.');
    assert.ok(data.libelleTache === 'مهمة بسيطة' || data.libelleTache === 'مهمة مركّبة');
    assert.ok(data.etapes.length >= 1 && data.etapes.length <= 3);
    assert.ok(data.piege.length > 0);

    const ultimesSrc = lireSansCommentaires('src/components/ExercicesUltimes.tsx');
    assert.equal(ultimesSrc.includes('بوصلة هذه الخطوة'), false);
    assert.ok(ultimesSrc.includes('<BoussoleAideSheet'));
  });

  it('Law 3: paper-first default, optional write toggle, official correction + 3 self-eval buttons', () => {
    const entrSrc = lireSansCommentaires('src/components/EntraineurSujet.tsx');
    assert.ok(entrSrc.includes('حلّ على ورقتك، أو:'));
    assert.ok(entrSrc.includes('اكتب إجابتك هنا'));
    assert.ok(entrSrc.includes('اعرض التصحيح الرسمي'));
    assert.ok(entrSrc.includes('أجبت صحيح'));
    assert.ok(entrSrc.includes('قريب'));
    assert.ok(entrSrc.includes('غلطت'));
    assert.equal(entrSrc.includes('أدرج قالب البوصلة'), false);
  });

  it('Law 4: 4h30 simulation reuses the exact same Bac paper screen with locked hints/correction', () => {
    const simSrc = lireSansCommentaires('src/components/SimulationEpreuve.tsx');
    assert.ok(simSrc.includes('<EntraineurSujet'));
    assert.ok(simSrc.includes('أنهيت الامتحان'));

    const sujetsSrc = lireSansCommentaires('src/components/SujetsOfficiels.tsx');
    assert.ok(sujetsSrc.includes('sujets-simu-btn'));
    assert.ok(sujetsSrc.includes('simu-finish-btn'));
  });

  it('Law 5: universal FocusShell and zero forbidden strings across BAC screens', () => {
    const focusFiles = [
      'src/components/ExercicesUltimes.tsx',
      'src/components/ExamenReadiness.tsx',
      'src/components/ExamBlanc.tsx',
      'src/components/SalleExamen.tsx',
      'src/components/BaniTexteScientifique.tsx',
      'src/components/SyntheseLibre.tsx',
      'src/components/SimulationEpreuve.tsx',
    ];
    for (const f of focusFiles) {
      assert.ok(lireSansCommentaires(f).includes('<FocusShell'), `${f} must wrap in FocusShell`);
    }

    const bacFiles = [
      ...focusFiles,
      'src/components/Tadarobati.tsx',
      'src/components/SujetsOfficiels.tsx',
      'src/components/EntraineurSujet.tsx',
      'src/components/FigureSujet.tsx',
      'src/components/LaboRedaction.tsx',
      'src/components/ChoixSynthese.tsx',
    ];
    const forbidden = [
      'بوصلة هذه الخطوة',
      'إخفاء مؤقت',
      'إخفاء المؤقّت',
      'طبقة نصّية متاحة',
      'قيد المراجعة',
      'تُرقَّع',
      'وضيفة',
      'تريد دليلًا ملموسًا',
      'لا نسبة مئوية ولا عدّ تنازلي',
      'يُستحسن مراجعة درس الوحدة',
      'يفتح الحصة',
    ];
    for (const f of bacFiles) {
      const code = lireSansCommentaires(f);
      for (const word of forbidden) {
        assert.equal(code.includes(word), false, `${f} still contains forbidden string « ${word} »`);
      }
    }
  });
});
