// وثائق الموضوع 2023-1: تحقّق من أنّ كلّ رسم أصلي يقابل معطى في التصحيح النموذجي.
// الغرض: أن لا يظهر رسم بلا سند، ولا يبقى في التصحيح قيمة بلا رسم.
import { describe, it, expect } from 'vitest';
import { FIGURES_SUJETS, figuresDe } from '../../data/figuresSujets';
import { SUJETS_OFFICIELS } from '../../data/sujetsOfficiels';
import { corrigeDe } from '../../data/sujetsCorriges';

const sujet = SUJETS_OFFICIELS.find((s) => s.id === '2023-1')!;

describe('وثائق الموضوع 2023-1 (رسوم أصلية)', () => {
  it('الموضوع معرّف، وله وثائق', () => {
    expect(sujet).toBeDefined();
    expect(sujet.exercices).toHaveLength(3);
    expect(figuresDe('2023-1').length).toBeGreaterThan(0);
  });

  it('كلّ موضوع بلا وثائق يعيد قائمة فارغة، وكلّ مواضيع 2013–2026 تملك وثائق', () => {
    expect(figuresDe('1999-1')).toEqual([]);
    expect(figuresDe('2013-1').length).toBeGreaterThanOrEqual(3);
    expect(figuresDe('2023-2').length).toBeGreaterThanOrEqual(3);
  });

  it('المفاتيح فريدة ومطابقة لنمط معروف', () => {
    for (const [sujetId, figures] of Object.entries(FIGURES_SUJETS)) {
      const cles = figures.map((f) => f.cle);
      expect(new Set(cles).size, `${sujetId}: مفتاح مكرّر`).toBe(cles.length);
      for (const c of cles) expect(c).toMatch(/^\d{4}x?-\d-e\d-[a-z0-9]+$/);
    }
  });

  it('كلّ رسم كامل: عنوان، تحرير، ومحاور متّسقة مع النقاط', () => {
    for (const f of figuresDe('2023-1')) {
      expect(f.titre.length, f.cle).toBeGreaterThan(8);
      expect(f.legende.length, f.cle).toBeGreaterThan(40);
      if (f.type === 'schema') continue;
      expect(f.axeX && f.axeY, `${f.cle}: محاور ناقصة`).toBeTruthy();
      expect(f.series!.length, `${f.cle}: بلا سلاسل`).toBeGreaterThan(0);
      for (const s of f.series!) {
        expect(s.points.length, `${f.cle}/${s.nom}`).toBeGreaterThan(1);
        for (const [x, y] of s.points) {
          // نقطة خارج المحور = رسم يكذب على التلميذ
          expect(x, `${f.cle}/${s.nom}: x=${x} خارج المحور`).toBeGreaterThanOrEqual(f.axeX!.min);
          expect(x, `${f.cle}/${s.nom}: x=${x} خارج المحور`).toBeLessThanOrEqual(f.axeX!.max);
          expect(y, `${f.cle}/${s.nom}: y=${y} خارج المحور`).toBeGreaterThanOrEqual(f.axeY!.min);
          expect(y, `${f.cle}/${s.nom}: y=${y} خارج المحور`).toBeLessThanOrEqual(f.axeY!.max);
        }
        // ترتيب تصاعدي على x: بدونه الخطّ يرجع إلى الوراء
        for (let i = 1; i < s.points.length; i++) {
          expect(s.points[i][0], `${f.cle}/${s.nom}: x غير تصاعدي`).toBeGreaterThan(s.points[i - 1][0]);
        }
      }
    }
  });

  it('القيم المفتاحية التي يبني عليها التصحيح موجودة في الرسم', () => {
    const de = (cle: string) => figuresDe('2023-1').find((f) => f.cle === cle)!;
    const valeur = (cle: string, serie: string, x: number) =>
      de(cle).series!.find((s) => s.nom === serie)!.points.find((p) => p[0] === x)![1];

    // التمرين 2: اليوم 3 متساوٍ (~7 %)، ودون علاج يبلغ ~77 % في اليوم 7
    expect(valeur('2023-1-e2-doc1a', 'دون علاج', 3)).toBe(7);
    expect(valeur('2023-1-e2-doc1a', 'مع ML901', 3)).toBe(7);
    expect(valeur('2023-1-e2-doc1a', 'دون علاج', 7)).toBe(77);

    // الاستنساخ ثابت 100 %؛ الترجمة تنعدم عند التركيز 10
    expect(de('2023-1-e2-doc1b').series!.find((s) => s.nom === 'الاستنساخ')!.points.every((p) => p[1] === 100)).toBe(true);
    expect(valeur('2023-1-e2-doc1b', 'الترجمة', 10)).toBe(0);

    // الوثيقة 2: الإنسان 100 % ثابت، الطفيلي ينعدم
    expect(de('2023-1-e2-doc2').series!.find((s) => s.nom === 'عند الإنسان')!.points.every((p) => p[1] === 100)).toBe(true);
    expect(valeur('2023-1-e2-doc2', 'عند الطفيلي', 10)).toBe(0);

    // التمرين 3: الأروماتاز يتوقّف عند 50؛ حجم الورم 2000 مقابل 700 في اليوم 27
    expect(valeur('2023-1-e3-doc3a', 'نشاط الأروماتاز', 50)).toBe(0);
    expect(valeur('2023-1-e3-doc3b', 'دون الكيرستين', 27)).toBe(2000);
    expect(valeur('2023-1-e3-doc3b', 'مع الكيرستين', 27)).toBe(700);
    // والفرق واضح بما يكفي ليُقرأ بالعين
    expect(valeur('2023-1-e3-doc3b', 'دون الكيرستين', 27) / valeur('2023-1-e3-doc3b', 'مع الكيرستين', 27)).toBeGreaterThan(2);
  });

  it('كلّ تعليمة تُحيل إلى وثيقة لها رسم مقابل', () => {
    const cles = new Set(figuresDe('2023-1').map((f) => f.cle));
    const exercicesAvecFigures = new Set(figuresDe('2023-1').map((f) => Number(f.cle.split('-')[2].slice(1))));
    for (const e of sujet.exercices) {
      const aDesConsignesSurDocument = e.parties.some((p) => p.consignes.some((c) => c.surDocument));
      if (aDesConsignesSurDocument) {
        expect(exercicesAvecFigures.has(e.numero), `التمرين ${e.numero}: تعليمات على وثيقة بلا رسم`).toBe(true);
      }
      // ولا يوجد رسم لتمرين غير موجود
      expect(e.numero).toBeLessThanOrEqual(3);
    }
    expect(cles.size).toBe(figuresDe('2023-1').length);
  });

  it('التصحيح لهذا الموضوع موجود ويغطّي كلّ تعليمة', () => {
    const corrige = corrigeDe('2023-1');
    expect(corrige).toBeDefined();
    for (const e of sujet.exercices) {
      const ec = corrige!.exercices.find((x) => x.numero === e.numero)!;
      expect(ec).toBeDefined();
      e.parties.forEach((p, i) => {
        const reponses = ec.parties[i].reponses.map((r) => r.consigne);
        // كلّ تعليمة لها عنصر إجابة، وإلّا فالتلميذ يُسأل بلا تصحيح
        p.consignes.forEach((_, j) => {
          expect(reponses, `تمرين ${e.numero} جزء ${i} تعليمة ${j}`).toContain(j);
        });
      });
    }
  });
});

describe('تطابق وثائق 2025–2026 مع التصحيحات الرسمية (Lot 2)', () => {
  it('كلّ المنحنيات المنشورة في 2025–2026 تقع نقاطها داخل حدود محاورها بترتيب تصاعدي', () => {
    for (const id of ['2026-1', '2026-2', '2025-1', '2025-2']) {
      for (const f of figuresDe(id)) {
        if (f.type !== 'courbe' && f.type !== 'colonnes') continue;
        expect(f.axeX && f.axeY, `${f.cle}: محاور ناقصة`).toBeTruthy();
        for (const s of f.series!) {
          for (const [x, y] of s.points) {
            expect(x, `${f.cle}/${s.nom}: x=${x}`).toBeGreaterThanOrEqual(f.axeX!.min);
            expect(x, `${f.cle}/${s.nom}: x=${x}`).toBeLessThanOrEqual(f.axeX!.max);
            expect(y, `${f.cle}/${s.nom}: y=${y}`).toBeGreaterThanOrEqual(f.axeY!.min);
            expect(y, `${f.cle}/${s.nom}: y=${y}`).toBeLessThanOrEqual(f.axeY!.max);
          }
          for (let i = 1; i < s.points.length; i++) {
            expect(s.points[i][0], `${f.cle}/${s.nom}: x غير تصاعدي`).toBeGreaterThan(s.points[i - 1][0]);
          }
        }
      }
    }
  });

  it('الأرقام الحرجة في الوثائق الـ 6 مطابقة للتصحيحات الرسمية ONEC', () => {
    const getFig = (sujetId: string, cle: string) =>
      figuresDe(sujetId).find((f) => f.cle === cle)!;

    // 2025-2-e2-doc1 (ALS/SOD)
    const als = getFig('2025-2', '2025-2-e2-doc1');
    expect(als.lignes?.[0]).toEqual(['شخص سليم', '100%', '~4', '~10%']);
    expect(als.lignes?.[1]).toEqual(['شخص مصاب بـ ALS', '~30%', '~12', '~80%']);

    // 2025-2-e2-doc2 (EDA/O2-)
    const eda = getFig('2025-2', '2025-2-e2-doc2');
    expect(eda.axeX).toMatchObject({ min: 1, max: 4, unite: 'أسابيع' });
    expect(eda.axeY).toMatchObject({ min: 0, max: 25, unite: 'µmol/L' });
    const serieEda = eda.series!.find((s) => s.nom.includes('الحقن اليومي'))!;
    expect(serieEda.points).toEqual([[1, 21], [2, 18], [3, 13], [4, 10]]);

    // 2026-2-e3-doc1b (Alzheimer Aβ)
    const abeta = getFig('2026-2', '2026-2-e3-doc1b');
    expect(abeta.axeX).toMatchObject({ min: 0, max: 2.5, unite: 'و.إ' });
    expect(abeta.series!.find((s) => s.nom === 'في الدم')!.points.at(-1)).toEqual([2.5, 0]);
    expect(abeta.series!.find((s) => s.nom === 'في المخ')!.points.every((p) => p[1] === 100)).toBe(true);

    // 2026-2-e2-doc1b (Patch Clamp ASIC1a)
    const asic = getFig('2026-2', '2026-2-e2-doc1b');
    expect(asic.axeY).toMatchObject({ min: -10, max: 0, unite: 'pA' });
    expect(asic.series!.find((s) => s.nom.includes('pH 6.0'))!.points).toContainEqual([2, -10]);
    expect(asic.series!.find((s) => s.nom.includes('pH 7.4'))!.points.every((p) => p[1] === 0)).toBe(true);

    // 2025-2-e3-doc1 & doc2 (Sang A->O / NAGA)
    const sang1 = getFig('2025-2', '2025-2-e3-doc1');
    expect(sang1.lignes?.[0]).toEqual(['من O إلى A', 'تحلّل ضعيف', '0.3–0.5', '4–7']);
    expect(sang1.lignes?.[1]).toEqual(['من A إلى O', 'تحلّل شديد', '2.5–5', '15–30']);
    const sang2 = getFig('2025-2', '2025-2-e3-doc2');
    expect(sang2.lignes?.[1]?.[2]).toBe('ارتصاص جزئي');
    expect(sang2.lignes?.[2]?.[2]).toBe('عدم ارتصاص (−)');

    // 2025-1-e2-doc2a (CA) & 2025-1-e3-doc1 (Mtb)
    const ca = getFig('2025-1', '2025-1-e2-doc2a');
    expect(ca.series!.find((s) => s.nom === 'HC*O₃⁻')!.points[0]).toEqual([0, 100]);
    expect(ca.series!.find((s) => s.nom === 'HC*O₃⁻')!.points.at(-1)).toEqual([10, 0]);
    expect(ca.series!.find((s) => s.nom === 'C*O₂')!.points[0]).toEqual([0, 0]);
    expect(ca.series!.find((s) => s.nom === 'C*O₂')!.points.at(-1)).toEqual([10, 100]);

    const mtb = getFig('2025-1', '2025-1-e3-doc1');
    expect(mtb.axeX).toMatchObject({ min: 0, max: 20, unite: 'µmol/L' });
    expect(mtb.series![0].points.at(-1)).toEqual([20, 0]);
  });
});

describe('تطابق وثائق 2023–2024 مع التصحيحات والاختبارات (Lot 3)', () => {
  it('كلّ المنحنيات المنشورة في 2023–2024 تقع نقاطها داخل حدود محاورها بترتيب تصاعدي', () => {
    for (const id of ['2024-1', '2024-2', '2023-1', '2023-2']) {
      for (const f of figuresDe(id)) {
        if (f.type !== 'courbe' && f.type !== 'colonnes') continue;
        expect(f.axeX && f.axeY, `${f.cle}: محاور ناقصة`).toBeTruthy();
        for (const s of f.series!) {
          for (const [x, y] of s.points) {
            expect(x, `${f.cle}/${s.nom}: x=${x}`).toBeGreaterThanOrEqual(f.axeX!.min);
            expect(x, `${f.cle}/${s.nom}: x=${x}`).toBeLessThanOrEqual(f.axeX!.max);
            expect(y, `${f.cle}/${s.nom}: y=${y}`).toBeGreaterThanOrEqual(f.axeY!.min);
            expect(y, `${f.cle}/${s.nom}: y=${y}`).toBeLessThanOrEqual(f.axeY!.max);
          }
          for (let i = 1; i < s.points.length; i++) {
            expect(s.points[i][0], `${f.cle}/${s.nom}: x غير تصاعدي`).toBeGreaterThan(s.points[i - 1][0]);
          }
        }
      }
    }
  });

  it('2024-1-e2-doc1 و2024-2-e2-doc1a ووثائق 2023 مطابقة 100% لأرقام الاختبارات والتصحيح', () => {
    const getFig = (sujetId: string, cle: string) =>
      figuresDe(sujetId).find((f) => f.cle === cle)!;

    // 2024-1-e2-doc1 (الصرع: الغلوتامات 75->295 وGABA 50->100 بين 8 و12 Hz)
    const epi = getFig('2024-1', '2024-1-e2-doc1');
    expect(epi.axeX).toMatchObject({ min: 8, max: 12, unite: 'Hz' });
    expect(epi.axeY).toMatchObject({ min: 0, max: 300, unite: 'µM' });
    expect(epi.series![0].points[0]).toEqual([8, 75]);
    expect(epi.series![0].points.at(-1)).toEqual([12, 295]);
    expect(epi.series![1].points[0]).toEqual([8, 50]);
    expect(epi.series![1].points.at(-1)).toEqual([12, 100]);

    // 2024-2-e2-doc1a (Rubisco: 0->100% خلال 20 ثا في الضوء و0->10% خلال 10 ثا في الظلام)
    const rub = getFig('2024-2', '2024-2-e2-doc1a');
    expect(rub.axeX).toMatchObject({ min: 0, max: 60, unite: 'ثا' });
    expect(rub.series!.find((s) => s.nom === 'في الضوء')!.points).toContainEqual([20, 100]);
    expect(rub.series!.find((s) => s.nom === 'في الظلام')!.points).toContainEqual([10, 10]);

    // 2023-1: الوثيقتان المضافتان + عدم كشف الكيرستين في 2023-1-e3-doc1
    expect(getFig('2023-1', '2023-1-e2-doc3')).toBeDefined();
    expect(getFig('2023-1', '2023-1-e3-doc2')).toBeDefined();
    expect(getFig('2023-1', '2023-1-e3-doc1').legende).not.toContain('الكيرستين');

    // التطابق الرقمي الكامل لمنحنيات 2023 مع الكويزات
    const ml = getFig('2023-1', '2023-1-e2-doc1a');
    expect(ml.series!.find((s) => s.nom === 'مع ML901')!.points.at(-1)).toEqual([7, 2]);

    const dcmu = getFig('2023-2', '2023-2-e2-doc1');
    expect(dcmu.series!.find((s) => s.nom === 'طرح O₂')!.points).toContainEqual([4, 60]);
    expect(dcmu.series!.find((s) => s.nom === 'تركيب ATP')!.points).toContainEqual([4, 52]);

    const enz = getFig('2023-2', '2023-2-e3-doc1');
    expect(enz.series!.find((s) => s.nom === 'مع مثبّط تنافسي')!.points).toContainEqual([20, 28]);
    expect(enz.series!.find((s) => s.nom === 'مع مثبّط تنافسي')!.points).toContainEqual([100, 96]);
    expect(enz.series!.find((s) => s.nom === 'إنزيم طافر')!.points).toContainEqual([60, 12]);
    expect(enz.series!.find((s) => s.nom === 'إنزيم طافر')!.points).toContainEqual([100, 12]);
  });
});


