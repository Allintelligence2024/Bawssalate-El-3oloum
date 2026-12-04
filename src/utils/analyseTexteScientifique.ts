// src/utils/analyseTexteScientifique.ts
// محلّل محلي 100% دون إنترنت للنصّ العلمي (التمرين 1 — 5 نقاط) والتركيب الحرّ.
// يفحص: الكلمات المفتاحية العلمية (مع المرادفات والرموز الفرنسية)، النفي القريب،
// حشو الكلمات، وبنية النص العلمي الرسمية (مقدّمة + طرح المشكل + عرض بالروابط + خاتمة).

import {
  detecterStuffing,
  normalizeAr,
  sansAl,
  tokenAffirme,
  tokenizeAr,
} from './arabeNormalisation';

export interface ConceptScientifique {
  id: string;
  labelAr: string;
  /** مصطلحات مقبولة (عربي + مرادفات + رموز علمية مثل ARNm / ATP / CMH) */
  termes: string[];
  /** إن كانت الجملة المستهدفة نفسها تحمل نفيًا علميًا (مثل: لا يُستهلك، لا يغادر) */
  accepteNegation?: boolean;
  poids?: number;
}

export interface ResultatConcept {
  id: string;
  labelAr: string;
  present: boolean;
  termeTrouve?: string;
}

export interface VerificationStructure {
  introduction: boolean;
  probleme: boolean;
  corps: boolean;
  conclusion: boolean;
  connecteursTrouves: string[];
}

export interface RapportAnalyseTexte {
  nbMots: number;
  concepts: ResultatConcept[];
  presents: number;
  totalConcepts: number;
  manquants: ResultatConcept[];
  structure: VerificationStructure;
  structureComplete: boolean;
  estHachou: boolean;
  noteEstimeeSur5: number;
  verdictAr: string;
  conseilsAr: string[];
}

const MARQUEURS_PROBLEME = [
  'كيف',
  'ما هو',
  'ما هي',
  'فكيف',
  'فما',
  'لماذا',
  'اين',
  'أين',
  'ما دور',
  'ما تاثير',
  'ما تأثير',
  'ما مصير',
  'ما العلاقة',
  'كيفاش',
];

const CONNECTEURS_LOGIQUES = [
  'لأنّ',
  'بسبب',
  'ممّا يؤدّي',
  'وبالتالي',
  'إذن',
  'بفضل',
  'عبر',
  'بواسطة',
  'حيث',
  'فينتج',
  'فيؤدّي',
  'وعليه',
  'من أجل',
  'بينما',
  'عكس',
  'نتيجة',
];

const MARQUEURS_CONCLUSION = [
  'خلاصة',
  'خلاصه',
  'نستنتج',
  'ومنه',
  'ختاما',
  'ختامًا',
  'في الاخير',
  'في الأخير',
  'نخلص',
  'في الختام',
  'وهكذا',
  'اذن',
  'إذن',
  'بالتالي',
];

function arrondirQuart(n: number): number {
  return Math.round(n * 4) / 4;
}

function conceptEstPresent(texteBrut: string, texteNorm: string, concept: ConceptScientifique): string | undefined {
  for (const terme of concept.termes) {
    const tNorm = normalizeAr(terme);
    if (!tNorm) continue;

    // الرموز العلمية اللاتينية القصيرة (ATP, ADN, pH, O2, K+, LB, LT4, LTc, CMH...)
    const estSymboleLatin = /^[a-z0-9+\-²³₁₂]+$/i.test(terme.trim());
    if (estSymboleLatin) {
      const escaped = tNorm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, 'i');
      if (regex.test(texteNorm)) return terme;
      continue;
    }

    // عبارات متعددة الكلمات: نفحص وجود معظم الكلمات الأساسية في النص
    const tokensTerme = tokenizeAr(terme, true).map(sansAl);
    if (tokensTerme.length >= 2) {
      const tousPresents = tokensTerme.every((tok) => {
        if (concept.accepteNegation) {
          return texteNorm.includes(tok);
        }
        return tokenAffirme(texteBrut, tok);
      });
      if (tousPresents) return terme;
      continue;
    }

    // كلمة واحدة: نفحصها مع مراعاة النفي القريب
    if (concept.accepteNegation) {
      if (texteNorm.includes(sansAl(tNorm))) return terme;
    } else if (tokenAffirme(texteBrut, tNorm)) {
      return terme;
    }
  }
  return undefined;
}

export function verifierStructureTexte(
  texteBrut: string,
  presents: number,
  totalConcepts: number,
): VerificationStructure {
  const propre = (texteBrut || '').trim();
  const norm = normalizeAr(propre);
  const mots = tokenizeAr(propre, false);

  // 1. طرح المشكل العلمي: علامة استفهام أو أداة استفهام علمية
  const aPointInterrogation = /[؟?]/.test(propre);
  const aMarqueurInterro = MARQUEURS_PROBLEME.some((m) => norm.includes(normalizeAr(m)));
  const probleme = aPointInterrogation || (aMarqueurInterro && mots.length >= 14);

  // 2. المقدمة: وجود تمهيد قبل طرح المشكل أو فقرة أولى لا تقل عن 8 كلمات
  const idxQ = propre.search(/[؟?]/);
  let introduction = false;
  if (idxQ > 0) {
    const avantQ = tokenizeAr(propre.slice(0, idxQ), false);
    introduction = avantQ.length >= 6;
  } else {
    const paragraphes = propre.split(/\n+/).map((p) => p.trim()).filter(Boolean);
    introduction = paragraphes.length >= 2 ? tokenizeAr(paragraphes[0], false).length >= 6 : mots.length >= 18;
  }

  // 3. الروابط السببية والمنطقية
  const connecteursTrouves: string[] = [];
  for (const c of CONNECTEURS_LOGIQUES) {
    const cNorm = normalizeAr(c);
    if (norm.includes(cNorm) && !connecteursTrouves.includes(c)) {
      connecteursTrouves.push(c);
    }
  }

  // 4. العرض: يحتوي على مفاهيم علمية حقيقية وطول كافٍ
  const seuilConcepts = Math.max(1, Math.min(2, totalConcepts));
  const corps = mots.length >= 18 && presents >= seuilConcepts;

  // 5. الخاتمة: مؤشر ختامي في الثلث الأخير من النص أو فقرة أخيرة تلخّص
  const dernierTiers = propre.slice(Math.floor(propre.length * 0.55));
  const dernierTiersNorm = normalizeAr(dernierTiers);
  const conclusion =
    mots.length >= 20 &&
    MARQUEURS_CONCLUSION.some((m) => dernierTiersNorm.includes(normalizeAr(m)));

  return {
    introduction,
    probleme,
    corps,
    conclusion,
    connecteursTrouves,
  };
}

/**
 * تحليل نصّ علمي أو تركيب حرّ 100% محليًا، وإرجاع:
 * - الكلمات المفتاحية الموجودة والناقصة
 * - فحص بنية النص العلمي (مقدّمة · مشكل · عرض · خاتمة)
 * - كشف الحشو
 * - تقدير صادق على 5 نقاط (بسلّم 0.25)
 */
export function analyserTexteScientifique(
  texte: string,
  concepts: ConceptScientifique[],
  options?: { exigerStructureComplete?: boolean },
): RapportAnalyseTexte {
  const propre = (texte || '').trim();
  const norm = normalizeAr(propre);
  const mots = tokenizeAr(propre, false);
  const estHachou = detecterStuffing(propre);

  const resultats: ResultatConcept[] = concepts.map((c) => {
    const trouve = conceptEstPresent(propre, norm, c);
    return {
      id: c.id,
      labelAr: c.labelAr,
      present: Boolean(trouve),
      termeTrouve: trouve,
    };
  });

  const presents = resultats.filter((r) => r.present).length;
  const manquants = resultats.filter((r) => !r.present);
  const structure = verifierStructureTexte(propre, presents, concepts.length);
  const structureComplete =
    structure.introduction && structure.probleme && structure.corps && structure.conclusion;

  // حساب التقدير على 5 نقاط بسلّم 0.25 (محاكاة سلم البكالوريا للتمرين 1)
  const exigerStructure = options?.exigerStructureComplete ?? true;
  let score = 0;

  if (mots.length >= 5) {
    const poidsTotal = concepts.reduce((acc, c) => acc + (c.poids ?? 1), 0) || 1;
    const poidsAtteint = concepts.reduce(
      (acc, c, idx) => acc + (resultats[idx]?.present ? (c.poids ?? 1) : 0),
      0,
    );
    const ratioConcepts = poidsAtteint / poidsTotal;

    if (exigerStructure) {
      // 3.25 للمعارف والكلمات المفتاحية + 1.25 لهيكلة النص العلمي + 0.5 للروابط المنطقية
      score += ratioConcepts * 3.25;
      if (structure.introduction) score += 0.25;
      if (structure.probleme) score += 0.5;
      if (structure.corps) score += 0.25;
      if (structure.conclusion) score += 0.25;
      if (structure.connecteursTrouves.length >= 2) score += 0.5;
      else if (structure.connecteursTrouves.length === 1) score += 0.25;
    } else {
      // للتركيب الحرّ القصير (لا يشترط مقدمة ومشكل علمي بالضرورة)
      score += ratioConcepts * 4.0;
      if (structure.connecteursTrouves.length >= 1) score += 0.5;
      if (structure.conclusion || mots.length >= 25) score += 0.5;
    }

    if (estHachou) {
      score = Math.min(score, 1.5);
    }
  }

  const noteEstimeeSur5 = Math.max(0, Math.min(5, arrondirQuart(score)));

  const conseilsAr: string[] = [];
  if (estHachou) {
    conseilsAr.push('تنبيه حشو: تجنّب سرد المصطلحات بفواصل متتالية — اربطها في جمل سببية متماسكة.');
  }
  if (exigerStructure && !structure.probleme) {
    conseilsAr.push('أضف «طرح المشكل العلمي» في نهاية المقدّمة بصيغة تساؤل واضح (؟) — عليه 0.5 ن مضمونة.');
  }
  if (exigerStructure && !structure.conclusion) {
    conseilsAr.push('اختم النص بجملة مركّزة تبدأ بـ «خلاصة / ومنه نستنتج…» تجيب مباشرة عن المشكل.');
  }
  if (structure.connecteursTrouves.length === 0 && mots.length >= 8) {
    conseilsAr.push('استعمل روابط سببية دقيقة (لأنّ، ممّا يؤدّي إلى، وبالتالي، بفضل) لربط الآليات.');
  }
  if (manquants.length > 0) {
    const apercu = manquants
      .slice(0, 3)
      .map((m) => m.labelAr)
      .join(' · ');
    conseilsAr.push(`كلمات مفتاحية غائبة قد تنقص من تنقيطك: ${apercu}.`);
  }

  let verdictAr = 'ابدأ بكتابة فقرتك العلمية لتظهر لك الكلمات المفتاحية والهيكلة فورًا.';
  if (mots.length >= 5) {
    if (estHachou) {
      verdictAr = 'حشو مصطلحات — أعد صياغة الأفكار في جمل علمية مترابطة.';
    } else if (noteEstimeeSur5 >= 4.25) {
      verdictAr = 'صياغة علمية متينة — قريبة جدًا من العلامة الكاملة في البكالوريا.';
    } else if (noteEstimeeSur5 >= 3.0) {
      verdictAr = 'أساس جيّد — أضف المصطلحات الناقصة واضبط الهيكلة لترفع النقطة.';
    } else if (noteEstimeeSur5 >= 1.75) {
      verdictAr = 'إجابة جزئية — مازال ينقصك ربط الآليات والكلمات المفتاحية الأساسية.';
    } else {
      verdictAr = 'إجابة هشّة — هذا بالضبط سبب ضياع النقاط في التمرين الأول؛ راجع العناصر الناقصة بالأسفل.';
    }
  }

  return {
    nbMots: mots.length,
    concepts: resultats,
    presents,
    totalConcepts: concepts.length,
    manquants,
    structure,
    structureComplete,
    estHachou,
    noteEstimeeSur5,
    verdictAr,
    conseilsAr,
  };
}

/**
 * استخراج تلقائي لمفاهيم مفتاحية من أسطر نموذج الإجابة (لترقية «التركيب الحرّ» لجميع الوحدات الـ 11)
 * دون تكرار يدوي.
 */
export function extraireConceptsDepuisModele(modele: string[]): ConceptScientifique[] {
  return modele.map((ligne, idx) => {
    const propres = ligne.replace(/^(خلاصة\s*:|مقدمة\s*:)/, '').trim();
    const tokens = tokenizeAr(propres, true).filter((t) => t.length >= 3);
    // ننتقي أبرز 3–4 مصطلحات علمية طويلة أو رموز لاتينية من كل عنصر نموذج
    const symboles = (propres.match(/\b[A-Za-z][A-Za-z0-9²³⁺⁻₂+/_-]{1,10}\b/g) ?? []).slice(0, 2);
    const motsCles = tokens
      .filter((t) => !symboles.some((s) => normalizeAr(s) === t))
      .sort((a, b) => b.length - a.length)
      .slice(0, 3);
    const termes = Array.from(new Set([...symboles, ...motsCles]));
    const labelCourt =
      propres.length > 56 ? `${propres.slice(0, 56).trim()}…` : propres;
    return {
      id: `m_${idx + 1}`,
      labelAr: labelCourt,
      termes: termes.length > 0 ? termes : [propres.slice(0, 24)],
      accepteNegation: /(لا\s|دون\s|ليس)/.test(propres),
      poids: 1,
    };
  });
}
