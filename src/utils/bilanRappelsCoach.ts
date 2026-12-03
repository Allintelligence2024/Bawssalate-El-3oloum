// src/utils/bilanRappelsCoach.ts
// تقرير «مراجعاتي» الصادق باللغة العربية الفصحى — مبني مباشرة على SM-2 داخل `Etat.progression`
// مع مدرّج تكرار مرئي (▁▂▃▄▅) يعكس عدد المراجعات الفعلي (reps) دون أي نسب حفظ وهمية.

import { titreLecon } from '../data/programme';
import type { Etat } from '../types';
import { aujourdhui, nb } from './dates';
import { calculerBadgeRappel } from './rappelBadges';

export interface BilanRappelsCoach {
  totalSuivis: number;
  dusAujourdhui: Array<{ id: string; titre: string; reps: number }>;
  bientot: Array<{ id: string; titre: string; reps: number }>;
  consolides: Array<{ id: string; titre: string; reps: number }>;
  histogramme: string;
  resumeAr: string;
}

const BARRES = ['▁', '▂', '▃', '▄', '▅'] as const;

export function construireBilanRappels(
  etat: Etat,
  dateJour: string = aujourdhui(),
): BilanRappelsCoach {
  const dusAujourdhui: Array<{ id: string; titre: string; reps: number }> = [];
  const bientot: Array<{ id: string; titre: string; reps: number }> = [];
  const consolides: Array<{ id: string; titre: string; reps: number }> = [];
  const tranches = [0, 0, 0, 0, 0]; // reps: 0, 1, 2, 3, >=4

  for (const [id, prog] of Object.entries(etat.progression ?? {})) {
    const badge = calculerBadgeRappel(prog, dateJour);
    if (!badge) continue;
    const item = { id, titre: titreLecon(id), reps: badge.repetitions };
    const idx = Math.min(4, Math.max(0, badge.repetitions));
    tranches[idx] += 1;

    if (badge.etat === 'du') dusAujourdhui.push(item);
    else if (badge.etat === 'bientot') bientot.push(item);
    else consolides.push(item);
  }

  const totalSuivis = dusAujourdhui.length + bientot.length + consolides.length;
  const maxTranche = Math.max(1, ...tranches);
  const histogramme = tranches
    .map((c) => {
      if (c === 0) return BARRES[0];
      const niveau = Math.min(4, Math.max(1, Math.round((c / maxTranche) * 4)));
      return BARRES[niveau];
    })
    .join('');

  if (totalSuivis === 0) {
    return {
      totalSuivis: 0,
      dusAujourdhui,
      bientot,
      consolides,
      histogramme: '▁▁▁▁▁',
      resumeAr:
        'لم تُتمّ بعدُ أي درس ليدخل جدول المراجعة المتباعدة (SM-2). فور إنهائك لأوّل درس في «مساري»، سأتابع مواعيد استرجاعه تلقائيًّا هنا.',
    };
  }

  const lignes: string[] = [
    `حالة مراجعاتك المتباعدة (SM-2) على ${nb(totalSuivis)} درسًا منجزًا:`,
    `• مستحقّ للمراجعة اليوم: ${nb(dusAujourdhui.length)}`,
    `• مراجعة قريبة (خلال 3 أيام): ${nb(bientot.length)}`,
    `• مثبّت في الذاكرة: ${nb(consolides.length)}`,
    `• توزيع مرات التثبيت (0 ← 4+ مراجعات): ${histogramme}`,
  ];

  if (dusAujourdhui.length > 0) {
    lignes.push('');
    lignes.push('الأولوية الآن:');
    for (const d of dusAujourdhui.slice(0, 4)) {
      lignes.push(`- ${d.titre}`);
    }
  } else {
    lignes.push('');
    lignes.push('أحسنت! لا توجد مراجعات متأخرة اليوم — يمكنك التقدّم في درس جديد أو إنجاز إحماء الأسئلة الثلاثة.');
  }

  return {
    totalSuivis,
    dusAujourdhui,
    bientot,
    consolides,
    histogramme,
    resumeAr: lignes.join('\n'),
  };
}
