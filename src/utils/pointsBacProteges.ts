// src/utils/pointsBacProteges.ts
// دوال نقية (100% محلية) لحساب «نقاط الباك المحميّة»، التظليل المباشر للكلمات المفتاحية
// داخل نصّ التلميذ (قبل ← بعد)، واستخراج أهمّ خطوتين لرفع النقطة فورًا، وتسميات وزن الوحدات.

import type { RapportAnalyseTexte } from './analyseTexteScientifique';

export interface VictoireBac {
  id: string;
  pointsTexte: string;
  message: string;
  detail: string;
}

export type EvenementVictoireBac =
  | {
      type: 'texte';
      noteSur5: number;
      structureOk: boolean;
      presents: number;
      total: number;
    }
  | {
      type: 'youtube';
      score: number;
      total: number;
      uniteTitre?: string;
    }
  | {
      type: 'readiness';
      noteSur20: number;
      labelPortee?: string;
    }
  | {
      type: 'sprint3min';
    }
  | {
      type: 'examenDemain';
      pourcent: number;
      titreAr?: string;
    };

export function construireVictoireBac(evt: EvenementVictoireBac): VictoireBac {
  const id = `${evt.type}-${Date.now()}`;

  if (evt.type === 'texte') {
    const gain =
      evt.noteSur5 >= 4
        ? '+1.25 ن في التمرين 1'
        : evt.noteSur5 >= 2.75
          ? '+0.75 ن في التمرين 1'
          : '+0.5 ن في هيكلة النص';
    const message = evt.structureOk
      ? 'ثبّتّ هيكلة النص العلمي بنجاح — نقاط التمرين الأول أصبحت أضمن.'
      : `كشفت ${evt.presents} من ${evt.total} كلمات مفتاحية في نصّك العلمي.`;
    return {
      id,
      pointsTexte: gain,
      message,
      detail: `تقديرك الأخير: ${evt.noteSur5.toFixed(2)} / 5`,
    };
  }

  if (evt.type === 'youtube') {
    const ratio = evt.total > 0 ? evt.score / evt.total : 0;
    const gain = ratio >= 0.8 ? '+0.75 ن في استرجاع المعارف' : '+0.5 ن في كشف الفخاخ';
    const message =
      ratio >= 0.8
        ? 'تثبيت ممتاز بعد اليوتيوب — الفهم تحوّل إلى قدرة حقيقية على الإجابة.'
        : 'كشفت فخاخ الفهم الآن قبل الامتحان — هذه أكبر فائدة في 5 دقائق.';
    return {
      id,
      pointsTexte: gain,
      message,
      detail: evt.uniteTitre
        ? `${evt.uniteTitre} · ${evt.score}/${evt.total}`
        : `نتيجة الفحص: ${evt.score}/${evt.total}`,
    };
  }

  if (evt.type === 'readiness') {
    const gain = evt.noteSur20 >= 14 ? '+1.5 ن في جاهزية الباك' : '+1 ن في تشخيص الثغرات';
    return {
      id,
      pointsTexte: gain,
      message: 'أصبحت تعرف نقطتك الحقيقية على سلّم الباك — لا مجال للمفاجأة.',
      detail: `${evt.noteSur20.toFixed(2)} / 20${evt.labelPortee ? ` · ${evt.labelPortee}` : ''}`,
    };
  }

  if (evt.type === 'examenDemain') {
    return {
      id,
      pointsTexte: '+1 ن محميّة لفرض الغد',
      message: 'أنهيت جلسة إنقاذ الفرض وجهّزت ورقة النجاة لصباح الامتحان.',
      detail: evt.titreAr ? `${evt.titreAr} · ${evt.pourcent}%` : `الجاهزية: ${evt.pourcent}%`,
    };
  }

  return {
    id,
    pointsTexte: '+0.5 ن في التثبيت السريع',
    message: 'سبرينت 3 دقائق مكتمل — حافظت على إيقاعك بلا إرهاق.',
    detail: 'الاستمرارية الهادئة تصنع الفارق يوم الباك',
  };
}

export interface SegmentTexte {
  texte: string;
  surligne: boolean;
}

function echapperRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** يحوّل مصطلحًا عربيًا أو لاتينيًا إلى أنماط مرنة تتساهل مع التشكيل والتنوين واللواصق البسيطة. */
function motifsSouplesPourTerme(terme: string): string[] {
  const propre = terme.trim();
  if (propre.length < 2) return [];

  // رمز علمي لاتيني (ARNm, ATP, Vmax, CMH, LTc, pH, ES...)
  if (/^[a-z0-9+\-²³₁₂/_]+$/i.test(propre)) {
    return [`(?<![A-Za-z0-9])${echapperRegex(propre)}(?![A-Za-z0-9])`];
  }

  const diac = '[\u064B-\u065F\u0670\u0640]*';
  const construireMotAr = (mot: string): string | null => {
    const base = mot
      .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
      .replace(/^ال/, '')
      .replace(/ًا$|ا$|ة$|ه$/, '');
    if (base.length < 3) return null;
    const corps = Array.from(base)
      .map((ch) => {
        if ('أإآا'.includes(ch)) return `[أإآا]${diac}`;
        if ('ةه'.includes(ch)) return `[ةه]${diac}`;
        if ('يىئ'.includes(ch)) return `[يىئ]${diac}`;
        return `${echapperRegex(ch)}${diac}`;
      })
      .join('');
    // يلتقط «ال»، حروف الجرّ/العطف/المضارعة البسيطة، والتنوين/التاء المربوطة
    return `(?:[وفبكل]${diac})?(?:ال${diac}|[يتن]${diac})?${corps}(?:[ةهايةون]${diac}){0,2}`;
  };

  // عبارة من عدة كلمات: نحاول أولًا مطابقة العبارة المتصلة، ثمّ مفرداتها العلمية الأساسية
  const mots = propre.split(/\s+/).filter(Boolean);
  const motifs: string[] = [];

  if (mots.length >= 2) {
    const parties = mots.map(construireMotAr).filter((x): x is string => Boolean(x));
    if (parties.length >= 2) {
      motifs.push(parties.join('\\s+'));
    }
    for (const m of mots) {
      const p = construireMotAr(m);
      if (p) motifs.push(p);
    }
    return motifs;
  }

  const seul = construireMotAr(propre);
  return seul ? [seul] : [];
}

/**
 * يقطّع نصّ التلميذ إلى مقاطع عادية ومقاطع مظلّلة بالكلمات العلمية المكتشفة
 * دون تغيير النص الأصلي أو كسر اتجاه RTL.
 */
export function surlignerSegmentsTexte(
  texte: string,
  termesTrouves: string[],
): SegmentTexte[] {
  if (!texte) return [];
  const motifs = Array.from(
    new Set(
      termesTrouves
        .map((t) => t.trim())
        .filter((t) => t.length >= 2)
        .sort((a, b) => b.length - a.length)
        .flatMap(motifsSouplesPourTerme),
    ),
  );

  if (motifs.length === 0) {
    return [{ texte, surligne: false }];
  }

  const regex = new RegExp(`(${motifs.join('|')})`, 'gi');
  const resultat: SegmentTexte[] = [];
  let dernierIndex = 0;

  for (const match of texte.matchAll(regex)) {
    const idx = match.index ?? 0;
    const trouve = match[0];
    if (!trouve) continue;
    if (idx > dernierIndex) {
      resultat.push({ texte: texte.slice(dernierIndex, idx), surligne: false });
    }
    resultat.push({ texte: trouve, surligne: true });
    dernierIndex = idx + trouve.length;
  }

  if (dernierIndex < texte.length) {
    resultat.push({ texte: texte.slice(dernierIndex), surligne: false });
  }

  return resultat.length > 0 ? resultat : [{ texte, surligne: false }];
}

export interface AmeliorationPrioritaire {
  id: string;
  titre: string;
  gainPoints: string;
  exemple: string;
}

/**
 * يستخرج أهمّ خطوتين عمليّتين فقط (لا إغراق) لرفع نقطة النص العلمي فورًا
 * مع تقدير واقعي للنقاط المربوحة في سلّم البكالوريا.
 */
export function extraireTopManquants(
  rapport: RapportAnalyseTexte,
): AmeliorationPrioritaire[] {
  const actions: AmeliorationPrioritaire[] = [];

  if (!rapport.structure.probleme) {
    actions.push({
      id: 'struct-probleme',
      titre: 'أضف سؤال المشكل العلمي (؟) في نهاية المقدّمة',
      gainPoints: '+0.5 ن',
      exemple: 'فكيف تتدخّل هذه الآلية بدقّة لتحقيق الوظيفة المدروسة؟',
    });
  }

  if (!rapport.structure.conclusion) {
    actions.push({
      id: 'struct-conclusion',
      titre: 'اختم بجملة خلاصة تجيب مباشرة عن المشكل',
      gainPoints: '+0.5 ن',
      exemple: 'خلاصة: ومنه نستنتج أنّ تكامل البنية والآلية يضمن…',
    });
  }

  for (const manquant of rapport.manquants) {
    if (actions.length >= 2) break;
    actions.push({
      id: `concept-${manquant.id}`,
      titre: `أدمج مفهوم «${manquant.labelAr}» داخل جملة سببية`,
      gainPoints: '+0.75 ن',
      exemple: `استعمل رابطًا سببيًّا (لأنّ / ممّا يؤدّي إلى) واشرح دور: ${manquant.labelAr}.`,
    });
  }

  if (actions.length < 2 && rapport.structure.connecteursTrouves.length < 2) {
    actions.push({
      id: 'struct-connecteurs',
      titre: 'اربط أفكار العرض بروابط سببية علمية',
      gainPoints: '+0.5 ن',
      exemple: 'استعمل على الأقل رابطين مثل: لأنّ · بفضل · ممّا يؤدّي إلى · وبالتالي.',
    });
  }

  return actions.slice(0, 2);
}

/** تسمية واضحة ومفهومة لثقل الوحدة في بكالوريا علوم تجريبية بدل النجوم الغامضة وحدها. */
export function etiquetteImportanceBac(poidsBac: number): string {
  if (poidsBac >= 5) return 'تطيح بزاف في الباك';
  if (poidsBac === 4) return 'مهمّة جدًّا للباك';
  if (poidsBac === 3) return 'أساسية في الباك';
  return 'مطلوبة في البرنامج';
}
