// src/utils/bacPaperBridge.ts
// مساعد نقي لوضع «ورقة وقلم» في مواضيع الباك:
// 1. توليد 2–3 منعكسات منهجية قابلة للتحديد حسب أفعال التعليمات.
// 2. حفظ أفضل نقطة ذاتية (مضاعفات 0.25) في boussole_bac_autonote_v1.
// 3. تحويل حتى 3 معايير غير محدّدة كحدّ أقصى إلى مراجعة ErrorSRS (recordMistake) دون تكرار.

import type { Grille025Exercice } from '../data/bac/microTachesBac';
import type { ExerciceOfficiel } from '../data/sujetsOfficiels';
import { recordMistake } from './errorSrs';
import { arrondirQuart } from './baremeBac';

export const BAC_AUTONOTE_KEY = 'boussole_bac_autonote_v1';
export const MAX_BAC_SRS_MISTAKES_PER_EXO = 3;

export interface BacAutoNoteEntry {
  sujetId: string;
  exoNum: 1 | 2 | 3;
  note: number;
  bareme: number;
  coches: number;
  total: number;
  updatedAt: number;
}

export interface MicroReflexe {
  id: string;
  labelAr: string;
}

export const SHORT_UNIT_LABELS: Readonly<Record<string, string>> = {
  u1: 'تركيب البروتين',
  u2: 'بنية البروتين',
  u3: 'الإنزيمات',
  u4: 'المناعة',
  u5: 'العصبي',
  u6: 'التركيب الضوئي',
  u7: 'التنفّس والتخمّر',
  u8: 'تحوّلات الطاقة',
  u9: 'التكتونية',
  u10: 'بنية الأرض',
  u11: 'الجيولوجيا',
};

export function shortUnitLabel(unitId: string | undefined): string {
  if (!unitId) return '';
  return SHORT_UNIT_LABELS[unitId] ?? unitId;
}

export function bacAutoNoteKey(sujetId: string, exoNum: 1 | 2 | 3): string {
  return `${sujetId}:${exoNum}`;
}

export function loadBacAutoNotes(): Record<string, BacAutoNoteEntry> {
  try {
    if (typeof localStorage === 'undefined') return {};
    const raw = localStorage.getItem(BAC_AUTONOTE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const out: Record<string, BacAutoNoteEntry> = {};
    for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
      if (!v || typeof v !== 'object') continue;
      const r = v as Record<string, unknown>;
      const sujetId = typeof r.sujetId === 'string' ? r.sujetId.trim() : '';
      const exoNum = r.exoNum === 1 || r.exoNum === 2 || r.exoNum === 3 ? r.exoNum : null;
      const note = typeof r.note === 'number' && Number.isFinite(r.note) ? Math.max(0, arrondirQuart(r.note)) : null;
      const bareme = typeof r.bareme === 'number' && Number.isFinite(r.bareme) && r.bareme > 0 ? r.bareme : null;
      const coches = typeof r.coches === 'number' && Number.isFinite(r.coches) ? Math.max(0, Math.floor(r.coches)) : 0;
      const total = typeof r.total === 'number' && Number.isFinite(r.total) ? Math.max(0, Math.floor(r.total)) : 0;
      const updatedAt = typeof r.updatedAt === 'number' && Number.isFinite(r.updatedAt) ? r.updatedAt : 0;
      if (!sujetId || !exoNum || note === null || bareme === null) continue;
      out[k] = {
        sujetId,
        exoNum,
        note: Math.min(bareme, note),
        bareme,
        coches,
        total,
        updatedAt,
      };
    }
    return out;
  } catch {
    return {};
  }
}

export function getBacAutoNote(sujetId: string, exoNum: 1 | 2 | 3): BacAutoNoteEntry | null {
  const all = loadBacAutoNotes();
  return all[bacAutoNoteKey(sujetId, exoNum)] ?? null;
}

export function saveBacAutoNote(
  entry: Omit<BacAutoNoteEntry, 'updatedAt'> & { updatedAt?: number },
): BacAutoNoteEntry {
  const all = loadBacAutoNotes();
  const k = bacAutoNoteKey(entry.sujetId, entry.exoNum);
  const prev = all[k];
  const clampedNote = Math.min(entry.bareme, Math.max(0, arrondirQuart(entry.note)));
  // الاحتفاظ بأفضل نقطة مسجّلة للتمرين (مع تحديث التاريخ)
  const bestNote = prev ? Math.max(prev.note, clampedNote) : clampedNote;
  const saved: BacAutoNoteEntry = {
    sujetId: entry.sujetId,
    exoNum: entry.exoNum,
    note: bestNote,
    bareme: entry.bareme,
    coches: bestNote === clampedNote ? entry.coches : (prev?.coches ?? entry.coches),
    total: entry.total,
    updatedAt: entry.updatedAt ?? Date.now(),
  };
  all[k] = saved;
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(BAC_AUTONOTE_KEY, JSON.stringify(all));
    }
  } catch {
    // التخزين غير متاح
  }
  return saved;
}

export function buildMicroReflexesForExercice(exercice: ExerciceOfficiel): MicroReflexe[] {
  const allText = exercice.parties
    .flatMap((p) => p.consignes.map((c) => `${c.verbe} ${c.texte}`))
    .join(' ');

  const out: MicroReflexe[] = [];
  const push = (id: string, labelAr: string) => {
    if (out.length >= 3 || out.some((x) => x.id === id)) return;
    out.push({ id, labelAr });
  };

  if (/حلِّل|حلل|قارن/.test(allText)) {
    push('analyse', 'ذكرتُ القيم والوحدة وتوقّفتُ عند الملاحظة دون تفسير.');
  }
  if (/بيِّن|بيّن|بين\b|صادق|استدلّ|استدل/.test(allText)) {
    push('exploitation', 'استغللتُ كلّ وثيقة على حدة ثمّ ربطتُها بالنتيجة.');
  }
  if (/نصّ\s*علمي|نص\s*علمي/.test(allText)) {
    push('texte', 'وضعتُ مشكلًا علميًا في المقدمة، هيكلة واضحة، وخاتمة.');
  }
  if (/فسِّر|فسّر|علِّل|علّل|برِّر|برّر|اشرح/.test(allText)) {
    push('explication', 'ربطتُ السبب بالنتيجة عبر الآلية الجزيئية أو الخلوية.');
  }
  if (/اقترح\s*فرضي|فرضي/.test(allText)) {
    push('hypothese', 'صغتُ فرضية قابلة للاختبار ومرتبطة مباشرة بالمعطيات.');
  }
  if (/مخطّط|مخطط|رسم\s*تخطيطي/.test(allText)) {
    push('schema', 'أدرجتُ عنوانًا، مفتاحًا، وأسهمًا دالّة على التسلسل.');
  }

  // ضمان 2–3 منعكسات دائمًا
  if (out.length < 2) {
    push('termes', 'استعملتُ المصطلحات العلمية الدقيقة وربطتُها بالسند.');
  }
  if (out.length < 2) {
    push('structure', 'رتّبتُ إجابتي وفق المطلوب دون استطراد أو خروج عن السؤال.');
  }

  return out.slice(0, 3);
}

function truncateClean(text: string, maxLen = 110): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen - 1).trim()}…`;
}

export interface RecordBacMissesParams {
  sujetId: string;
  annee: number;
  exoNum: 1 | 2 | 3;
  unitId: string;
  grille: Grille025Exercice;
  pointsCoches: Record<string, boolean>;
  now?: number;
}

/**
 * يسجّل حتى 3 معايير غير محدّدة كحدّ أقصى داخل boussole_error_srs_v1 عبر recordMistake
 * دون أي تكرار على نفس المعرّف (id).
 */
export function recordUncheckedCriteriaToErrorSrs(params: RecordBacMissesParams): number {
  const { sujetId, annee, exoNum, unitId, grille, pointsCoches, now } = params;
  const seen = new Set<string>();
  let count = 0;

  for (const sec of grille.sections) {
    for (const q of sec.questions) {
      for (let idx = 0; idx < q.criteres.length; idx += 1) {
        if (count >= MAX_BAC_SRS_MISTAKES_PER_EXO) return count;
        const crit = q.criteres[idx];
        const legacyCle = `${q.cle}-pt-${idx}`;
        if (pointsCoches[crit.id] || pointsCoches[legacyCle]) continue;

        const srsId = `bac:${sujetId}:e${exoNum}:${crit.id}`;
        if (seen.has(srsId)) continue;
        seen.add(srsId);

        const rule = truncateClean(crit.texte, 120);
        const distractor = q.piege
          ? truncateClean(`الوقوع في فخّ: ${q.piege}`, 100)
          : 'الاكتفاء بذكر عامّ دون ربط بالوثيقة أو المصطلح الدقيق';

        // تناوب بسيط لموقع الإجابة الصحيحة بين 0 و1
        const correctIndex: 0 | 1 = count % 2 === 0 ? 0 : 1;
        const options: [string, string] =
          correctIndex === 0 ? [rule, distractor] : [distractor, rule];

        recordMistake(
          {
            id: srsId,
            source: 'bac',
            unitId,
            titleAr: `باك ${annee} ت${exoNum} · ${q.verbe} (${crit.points} ن)`,
            mistakeSummaryAr: `نقطة ناقصة في سؤال «${q.verbe}» (لم تُحدَّد في شبكة 0.25 ن).`,
            correctRuleAr: rule,
            questionPromptAr: `في باك ${annee} ت${exoNum} (${q.verbe})، ما المؤشّر الذي يضمن لك النقطة؟`,
            options,
            correctIndex,
          },
          now,
        );
        count += 1;
      }
    }
  }

  return count;
}
