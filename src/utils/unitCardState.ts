// src/utils/unitCardState.ts
// دالة نقية موحّدة لحساب الحالة البصرية ونسبة بطاقة الوحدة (تُستخدم في Masari.tsx وCartesDomaines.tsx).
// قاعدة الصدق المطلقة: لا نشاط حقيقي => 0% ومحايد «لم يبدأ» (أبدًا 25% ولا أحمر).

export type UnitVisualStatus = 'non_commence' | 'a_revoir' | 'en_cours' | 'maitrise';

export interface UnitCardMetrics {
  leconsTerminees: number;
  leconsTotal: number;
  erreursOuvertes: number;
  meilleurScorePct: number | null; // null إذا لم يُجتز أي اختبار أو باك فعلي في هذه الوحدة
}

export interface UnitCardVisual {
  percent: number;
  status: UnitVisualStatus;
  labelAr: string;
  tone: 'neutral' | 'danger' | 'amber' | 'emerald';
}

export function computeUnitCardVisual(m: UnitCardMetrics): UnitCardVisual {
  const ratioLecons =
    m.leconsTotal > 0 ? Math.round((m.leconsTerminees / m.leconsTotal) * 100) : 0;
  const hasRealActivity =
    m.leconsTerminees > 0 || m.erreursOuvertes > 0 || m.meilleurScorePct !== null;

  // قاعدة الصدق المطلقة: غياب أي نشاط فعلي => 0% محايد، أبدًا أحمر ولا 25%
  if (!hasRealActivity) {
    return { percent: 0, status: 'non_commence', labelAr: 'لم يبدأ', tone: 'neutral' };
  }

  // الأحمر يظهر فقط عند وجود خطأ مفتوح حقيقي أو نتيجة اختبار/باك أقل من 50%
  if (m.erreursOuvertes > 0 || (m.meilleurScorePct !== null && m.meilleurScorePct < 50)) {
    return {
      percent: Math.max(ratioLecons, m.meilleurScorePct ?? 0),
      status: 'a_revoir',
      labelAr: 'قيد المراجعة',
      tone: 'danger',
    };
  }

  if (ratioLecons >= 85 && (m.meilleurScorePct === null || m.meilleurScorePct >= 80)) {
    return {
      percent: Math.min(100, ratioLecons),
      status: 'maitrise',
      labelAr: 'متمكّن',
      tone: 'emerald',
    };
  }

  return {
    percent: Math.max(ratioLecons, m.meilleurScorePct ?? 0),
    status: 'en_cours',
    labelAr: 'في التقدّم',
    tone: 'amber',
  };
}
