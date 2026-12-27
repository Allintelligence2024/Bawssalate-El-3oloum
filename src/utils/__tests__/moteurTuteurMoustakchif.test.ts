import { describe, expect, it } from 'vitest';
import { repondreTuteurMoustakchif } from '../moteurTuteurMoustakchif';
import { migrerEtat } from '../etat';

describe('moteurTuteurMoustakchif — routage d’intention (Lot D)', () => {
  const etat = migrerEtat({});

  it('« اشرح لي درس مراحل الترجمة » retourne le cours مراحل الترجمة et PAS عقد الفعل العلمي', () => {
    const rep = repondreTuteurMoustakchif('اشرح لي درس مراحل الترجمة', { etat });
    expect(rep.texteAr).not.toContain('عقد الفعل العلمي');
    expect(rep.texteAr).toContain('الترجمة');
    expect(rep.actions?.some((a) => a.cible.type === 'lecon')).toBe(true);
  });

  it('« فسر لي الاستنساخ » retourne le cours الاستنساخ et PAS عقد الفعل العلمي', () => {
    const rep = repondreTuteurMoustakchif('فسر لي الاستنساخ', { etat });
    expect(rep.texteAr).not.toContain('عقد الفعل العلمي');
    expect(rep.texteAr).toContain('الاستنساخ');
    expect(rep.actions?.some((a) => a.cible.type === 'lecon')).toBe(true);
  });

  it('« ما عقد الفعل اشرح؟ » retourne bien le contrat du verbe méthodologique', () => {
    const rep = repondreTuteurMoustakchif('ما عقد الفعل اشرح؟', { etat });
    expect(rep.texteAr).toContain('عقد الفعل العلمي');
  });

  it('« الفرق بين التحليل والتفسير » retourne la réponse méthodologique', () => {
    const rep = repondreTuteurMoustakchif('الفرق بين التحليل والتفسير', { etat });
    expect(rep.texteAr).toMatch(/تحليل|تفسير/);
    expect(rep.texteAr).not.toContain('لم أجد مطابقة واضحة');
  });
});
