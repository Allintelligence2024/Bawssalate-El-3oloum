// بنك «البطاقات الذكية» الشامل — أكثر من 1000 بطاقة حقيقية من منهج البكالوريا (علوم الطبيعة والحياة 3AS)
// موزّعة على جميع الوحدات الـ 11 (u1..u11)، مشتقّة حصريًا من محتوى التطبيق الموثّق دون أي حشو.

import type { Etat } from '../types';
import { DOMAINES, titreLecon, UNITE_PAR_ID, UNITES, uniteDeLecon } from '../data/programme';
import { LESSON_GOLD_SUMMARIES } from '../data/lessonGoldSummaries';
import { QCM_LECONS } from '../data/qcmLecons';
import { ITEMS as DRILLS_D1 } from '../data/drills/domaine1';
import { ITEMS as DRILLS_D2 } from '../data/drills/domaine2';
import { ITEMS as DRILLS_D3 } from '../data/drills/domaine3';
import { ITEMS_N3 } from '../data/drills/niveau3';
import { LISTE_ATELIERS_CARTES } from '../data/ateliersCartes';
import { SITUATIONS_SYNTHESE } from '../data/syntheses';
import type { ItemDrill } from '../data/drills/types';
import { aujourdhui, differenceJours } from './dates';
import { cartesDeLecon, type Carte, type TypeCarte } from './flashcards';
import type { FiltreTypeCarte } from './flashcardsUI';

export interface CarteBanque extends Carte {
  uniteId: string;
}

export interface StatsUniteBanque {
  uniteId: string;
  total: number;
  rappel: number;
  preuve: number;
  piege: number;
}

export type TailleSessionBanque = 12 | 25 | 50 | 'all';

const UNITE_PAR_NUMERO: Record<number, (typeof UNITES)[number]> = Object.fromEntries(
  UNITES.map((u) => [u.numero, u]),
);

function normaliserCle(texte: string): string {
  return texte
    .replace(/[«»"'؟?!.,،:؛()[\]ـ]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

/**
 * تحويل صياغات الاختيار من متعدّد (MCQ) إلى أسئلة استرجاع نشط طبيعية للبطاقات الذكية،
 * مع ضمان عدم بقاء عبارات مثل «اختر العبارة» أو «ما الخيار الموافق».
 */
export function normaliserQuestionCarte(q: string): string {
  let out = q.trim();

  out = out.replace(/^اختر العبارة العلمية الصحيحة بخصوص\s+/, 'ما العبارة العلمية الصحيحة بخصوص ');
  out = out.replace(/^ما الخيار الموافق للبرنامج عندما نذكر\s+/, 'ما المعلومة الدقيقة في البرنامج حول ');
  out = out.replace(/^أي وصف دقيق لـ/, 'ما الوصف العلمي الدقيق لـ');
  out = out.replace(/^أي إكمال صحيح:\s*/, 'أكمل المفهوم العلمي: ');
  out = out.replace(/^أكمل:\s*«يرتبط مصطلح\s+(.+?)\s+في البرنامج بـ\s*_+\.?»$/, 'بماذا يرتبط مصطلح «$1» في البرنامج؟');
  out = out.replace(/^أي مصطلح في البرنامج يُعرَّف بـ:/, 'ما المصطلح العلمي الذي يُعرَّف بـ:');
  out = out.replace(/^أي استنتاج يرتبط بـ/, 'ما الاستنتاج العلمي المرتبط بـ');
  out = out.replace(/^أي علاقة صحيحة يبيّنها مصطلح\s+/, 'ما العلاقة العلمية التي يبيّنها مصطلح ');
  out = out.replace(/^أي عبارة تساعد على تمييز\s+/, 'كيف نميّز علميًّا ');
  out = out.replace(/^أي عبارة تساعد على تفسير\s+/, 'كيف نفسّر علميًّا ');
  out = out.replace(/^ما الجواب الأدق في تفسير\s+/, 'ما التفسير العلمي الدقيق لـ');
  out = out.replace(/^ما الجواب الأدق عن\s+/, 'ما الجواب العلمي الدقيق عن ');
  out = out.replace(/_{3,}/g, '...');

  if (!out.endsWith('؟') && !out.endsWith(':')) {
    out = out.replace(/\.+$/, '') + '؟';
  }
  return out;
}

function classerTypeDrill(item: ItemDrill): TypeCarte {
  if (item.n === 3) return 'preuve';
  const q = item.q;
  if (/لا يجب الخلط|الخلط|تمييز|فخّ|خطأ|خاطئ|يُخطئ/.test(q)) return 'piege';
  if (/استنتاج|تفسير|علاقة|دليل|تجربة|نتائج|منحنى|وثيقة|يُثبت|يُفسّر/.test(q)) return 'preuve';
  return 'rappel';
}

function explicationPropre(reponse: string, explication?: string, estDefMcq?: boolean): string | null {
  if (!explication) return null;
  const clean = explication.trim();
  if (!clean) return null;

  // استبعاد شروحات مشتّتات الـ QCM (التي تتحدّث عن «البقية» أو الخيارات الخاطئة غير الظاهرة في البطاقة)
  if (estDefMcq && /(البقية|ليست أيًّا منها|وليست أيًّا منها|بينما المطلوب)/.test(clean)) {
    return null;
  }

  // تجنّب تكرار نفس الإجابة حرفيًا في السطر الثاني
  const kRep = normaliserCle(reponse);
  const kExp = normaliserCle(clean);
  if (kExp === kRep || (kExp.includes(kRep) && kExp.length <= kRep.length + 28)) {
    return null;
  }
  return clean;
}

function lessonIdPourDrill(uniteId: string, axeId: number): string {
  const unite = UNITE_PAR_ID[uniteId];
  if (!unite || unite.lessonIds.length === 0) return 'd1-u1-l1-expression-genique';
  return unite.lessonIds[Math.abs(axeId) % unite.lessonIds.length];
}

let cacheBanque: CarteBanque[] | null = null;
let cacheStatsUnites: Record<string, StatsUniteBanque> | null = null;

function construireBanque(): CarteBanque[] {
  const result: CarteBanque[] = [];
  const seenIds = new Set<string>();
  const seenSignatures = new Set<string>();

  const pushCard = (carte: CarteBanque) => {
    const recto = carte.recto.trim();
    const verso = carte.verso.map((v) => v.trim()).filter(Boolean);
    if (!recto || verso.length === 0) return;
    if (seenIds.has(carte.id)) return;

    const sig = `${carte.uniteId}::${normaliserCle(recto)}`;
    if (seenSignatures.has(sig)) return;

    seenIds.add(carte.id);
    seenSignatures.add(sig);
    result.push({ ...carte, recto, verso });
  };

  // 1) بطاقات الفيش الذهبية الأساسية لكل الدروس (استرجاع + دليل + فخّ + صياغة البكالوريا)
  for (const unite of UNITES) {
    for (const lessonId of unite.lessonIds) {
      for (const base of cartesDeLecon(lessonId)) {
        pushCard({ ...base, uniteId: unite.id });
      }
      const g = LESSON_GOLD_SUMMARIES[lessonId];
      if (g?.bacSentenceFrameAr) {
        const titre = titreLecon(lessonId);
        pushCard({
          id: `${lessonId}#frame`,
          lessonId,
          uniteId: unite.id,
          type: 'preuve',
          recto: `كيف تصوغ الاستنتاج العلمي بدقّة في ورقة البكالوريا لدرس «${titre}»؟`,
          verso: [g.bacSentenceFrameAr],
        });
      }
    }
  }

  // 2) بطاقات التثبيت والتركيب والفخاخ من QCM الدروس (58 درسًا)
  for (const unite of UNITES) {
    for (const lessonId of unite.lessonIds) {
      const qcm = QCM_LECONS[lessonId];
      if (!qcm) continue;

      if (qcm.rappel?.question && qcm.rappel.options?.[0]) {
        const rep = qcm.rappel.options[0];
        const exp = explicationPropre(rep, qcm.rappel.explication);
        pushCard({
          id: `${lessonId}#qcm-rappel`,
          lessonId,
          uniteId: unite.id,
          type: 'rappel',
          recto: normaliserQuestionCarte(qcm.rappel.question),
          verso: exp ? [rep, exp] : [rep],
        });
      }

      if (qcm.synthese?.question && qcm.synthese.options?.[0]) {
        const rep = qcm.synthese.options[0];
        const exp = explicationPropre(rep, qcm.synthese.explication);
        pushCard({
          id: `${lessonId}#qcm-synthese`,
          lessonId,
          uniteId: unite.id,
          type: 'preuve',
          recto: normaliserQuestionCarte(qcm.synthese.question),
          verso: exp ? [rep, exp] : [rep],
        });
      }

      if (Array.isArray(qcm.pieges)) {
        qcm.pieges.forEach((p, idx) => {
          if (!p?.question || !p.options?.[0]) return;
          const rep = p.options[0];
          const exp = explicationPropre(rep, p.explication);
          pushCard({
            id: `${lessonId}#qcm-piege-${idx + 1}`,
            lessonId,
            uniteId: unite.id,
            type: 'piege',
            recto: normaliserQuestionCarte(p.question),
            verso: exp ? [rep, exp] : [rep],
          });
        });
      }
    }
  }

  // 3) بطاقات الاستدلال التجريبي العميق (المستوى 3 — 80 بطاقة دليل وتجربة)
  for (const item of ITEMS_N3) {
    const unite = UNITE_PAR_NUMERO[item.u];
    if (!unite || !item.o?.[0]) continue;
    const rep = item.o[0];
    const exp = explicationPropre(rep, item.e, false);
    pushCard({
      id: `n3#${item.id}`,
      lessonId: lessonIdPourDrill(unite.id, item.a),
      uniteId: unite.id,
      type: 'preuve',
      recto: normaliserQuestionCarte(item.q),
      verso: exp ? [rep, exp] : [rep],
    });
  }

  // 4) بطاقات التثبيت والمفاهيم والتفريق في المجالات الثلاثة (أكثر من 600 بطاقة موزّعة على كل الوحدات)
  const drillsComplets: ItemDrill[] = [...DRILLS_D1, ...DRILLS_D2, ...DRILLS_D3];
  const termesVusParUnite = new Set<string>();

  for (const item of drillsComplets) {
    const unite = UNITE_PAR_NUMERO[item.u];
    if (!unite || !item.o?.[0]) continue;

    // تجنّب تكرار نفس سؤال التعريف بين d002 و q001 حين تكون الإجابة مطابقة
    const answerSig = `${unite.id}::ans::${normaliserCle(item.o[0])}`;
    if (item.def && item.q.startsWith('المصطلح') && termesVusParUnite.has(answerSig)) {
      continue;
    }
    termesVusParUnite.add(answerSig);

    const rep = item.o[0];
    const exp = explicationPropre(rep, item.e, item.def);
    pushCard({
      id: `drill#${item.id}`,
      lessonId: lessonIdPourDrill(unite.id, item.a),
      uniteId: unite.id,
      type: classerTypeDrill(item),
      recto: normaliserQuestionCarte(item.q),
      verso: exp ? [rep, exp] : [rep],
    });
  }

  // 5) بطاقات ورشات الخرائط الذهنية (نقاط مفتاحية + أسئلة التحقّق)
  for (const atelier of LISTE_ATELIERS_CARTES) {
    const unite = UNITE_PAR_ID[atelier.uniteId];
    if (!unite) continue;
    const lessonId = atelier.lessonId || unite.lessonIds[0];

    if (atelier.pointsCles?.length) {
      pushCard({
        id: `atelier#${atelier.id}#cles`,
        lessonId,
        uniteId: unite.id,
        type: 'rappel',
        recto: `ما هي النقاط المفتاحية التي تلخّص مخطّط «${atelier.titre}»؟`,
        verso: atelier.pointsCles,
      });
    }

    if (atelier.verification?.length) {
      for (const v of atelier.verification) {
        const rep = v.options?.[v.bonneIndex];
        if (!v.question || !rep) continue;
        const exp = explicationPropre(rep, v.explication);
        pushCard({
          id: `atelier#${atelier.id}#${v.id}`,
          lessonId,
          uniteId: unite.id,
          type: /لماذا|تفسير|دليل|علاقة/.test(v.question) ? 'preuve' : 'rappel',
          recto: normaliserQuestionCarte(v.question),
          verso: exp ? [rep, exp] : [rep],
        });
      }
    }
  }

  // 6) بطاقات وضعيات التركيب البكالوري وفخاخها المنهجية
  for (const sit of SITUATIONS_SYNTHESE) {
    const unite = UNITE_PAR_ID[sit.uniteId];
    if (!unite) continue;
    const lessonId = unite.lessonIds[0];

    if (sit.question && sit.modele?.length) {
      pushCard({
        id: `synth#${sit.id}#modele`,
        lessonId,
        uniteId: unite.id,
        type: 'preuve',
        recto: `${sit.sujet ? `${sit.sujet} — ` : ''}${sit.question}`,
        verso: sit.modele,
      });
    }

    if (sit.diagnostic?.ar) {
      pushCard({
        id: `synth#${sit.id}#diag`,
        lessonId,
        uniteId: unite.id,
        type: 'piege',
        recto: `ما الخطأ المنهجي القاتل الذي يجب تجنّبه في وحدة «${unite.titre}»؟`,
        verso: [sit.diagnostic.ar, ...(sit.pieges ?? [])],
      });
    }
  }

  return result;
}

/** كامل بنك البطاقات الذكية (أكثر من 1000 بطاقة موزّعة على جميع الوحدات الـ 11). */
export function toutesLesCartesBanque(): CarteBanque[] {
  if (!cacheBanque) {
    cacheBanque = construireBanque();
  }
  return cacheBanque;
}

/** عدد البطاقات حسب كل وحدة ونوع البطاقة. */
export function statsBanqueParUnite(): Record<string, StatsUniteBanque> {
  if (!cacheStatsUnites) {
    const map: Record<string, StatsUniteBanque> = {};
    for (const u of UNITES) {
      map[u.id] = { uniteId: u.id, total: 0, rappel: 0, preuve: 0, piege: 0 };
    }
    for (const c of toutesLesCartesBanque()) {
      const bucket = map[c.uniteId] ?? (map[c.uniteId] = { uniteId: c.uniteId, total: 0, rappel: 0, preuve: 0, piege: 0 });
      bucket.total += 1;
      bucket[c.type] += 1;
    }
    cacheStatsUnites = map;
  }
  return cacheStatsUnites;
}

function melangerCopie<T>(arr: T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export interface OptionsSessionBanque {
  etat: Etat;
  /** قائمة فارغة تعني «كل الوحدات الـ 11». */
  uniteIds: string[];
  filtre: FiltreTypeCarte;
  taille: TailleSessionBanque;
  melanger?: boolean;
  jour?: string;
}

export interface ResultatSessionBanque {
  session: CarteBanque[];
  totalEligible: number;
  duesEligible: number;
  parBoite: Record<1 | 2 | 3, number>;
}

function estDue(etat: Etat, carteId: string, jour: string): boolean {
  const e = etat.flashcards?.[carteId];
  if (!e) return true;
  return differenceJours(jour, e.prochaine) <= 0;
}

/**
 * بناء جلسة بطاقات ذكية من البنك الشامل:
 * - تصفّي حسب الوحدات المختارة ونوع البطاقة.
 * - ترتّب المستحقّة أولًا (الصندوق 1 → 2 → 3)، ثم الجديدة، ثم غير المستحقّة لإتاحة المراجعة الحرّة دومًا.
 * - تحترم حجم الجلسة المختار (12 / 25 / 50 / الكل).
 */
export function construireSessionBanque(opts: OptionsSessionBanque): ResultatSessionBanque {
  const jour = opts.jour ?? aujourdhui();
  const unitSet = opts.uniteIds.length > 0 ? new Set(opts.uniteIds) : null;
  const toutes = toutesLesCartesBanque();

  const eligibles = toutes.filter((c) => {
    if (unitSet && !unitSet.has(c.uniteId)) return false;
    if (opts.filtre !== 'tous' && c.type !== opts.filtre) return false;
    return true;
  });

  const parBoite: Record<1 | 2 | 3, number> = { 1: 0, 2: 0, 3: 0 };
  const duesBoite: CarteBanque[] = [];
  const nouvelles: CarteBanque[] = [];
  const plusTard: CarteBanque[] = [];

  for (const c of eligibles) {
    const st = opts.etat.flashcards?.[c.id];
    if (st?.boite) parBoite[st.boite] += 1;

    if (!st) {
      nouvelles.push(c);
    } else if (estDue(opts.etat, c.id, jour)) {
      duesBoite.push(c);
    } else {
      plusTard.push(c);
    }
  }

  duesBoite.sort((a, b) => {
    const ba = opts.etat.flashcards?.[a.id]?.boite ?? 1;
    const bb = opts.etat.flashcards?.[b.id]?.boite ?? 1;
    return ba - bb;
  });

  const nouvellesOrd = opts.melanger ? melangerCopie(nouvelles) : nouvelles;
  const plusTardOrd = opts.melanger ? melangerCopie(plusTard) : plusTard;

  // توزيع متوازن على الوحدات المختارة في وضع «كل الوحدات» عند عدم الخلط كي يرى التلميذ تنوّعًا فوريًا
  const ordonnees = opts.melanger
    ? [...duesBoite, ...nouvellesOrd, ...plusTardOrd]
    : [...duesBoite, ...entrelacerParUnite(nouvellesOrd), ...plusTardOrd];

  const session =
    opts.taille === 'all' ? ordonnees : ordonnees.slice(0, opts.taille);

  return {
    session,
    totalEligible: eligibles.length,
    duesEligible: duesBoite.length + nouvelles.length,
    parBoite,
  };
}

/**
 * خلط منظّم (Round-Robin) حسب الوحدات حتى لا تبقى الجلسة السريعة محصورة في أول وحدة فقط عند اختيار «كل الوحدات».
 */
function entrelacerParUnite(cartes: CarteBanque[]): CarteBanque[] {
  const buckets = new Map<string, CarteBanque[]>();
  for (const c of cartes) {
    const list = buckets.get(c.uniteId);
    if (list) list.push(c);
    else buckets.set(c.uniteId, [c]);
  }
  const queues = [...buckets.values()];
  if (queues.length <= 1) return cartes;

  const out: CarteBanque[] = [];
  let idx = 0;
  let added = true;
  while (added) {
    added = false;
    for (const q of queues) {
      if (idx < q.length) {
        out.push(q[idx]);
        added = true;
      }
    }
    idx += 1;
  }
  return out;
}

/** المجالات مرتّبة مع وحداتها لدرج اختيار الوحدات. */
export function groupesUnitesParDomaine() {
  const stats = statsBanqueParUnite();
  return DOMAINES.map((d) => ({
    domaine: d,
    unites: d.unites
      .map((uid) => UNITE_PAR_ID[uid])
      .filter(Boolean)
      .map((u) => ({
        unite: u,
        stats: stats[u.id] ?? { uniteId: u.id, total: 0, rappel: 0, preuve: 0, piege: 0 },
      })),
  }));
}

export function uniteDeCarteBanque(carte: CarteBanque) {
  return UNITE_PAR_ID[carte.uniteId] ?? uniteDeLecon(carte.lessonId);
}
