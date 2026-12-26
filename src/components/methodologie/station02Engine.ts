import type { DefiGraphe } from '../../data/methodologie/academie8Min';

export interface ChoixStation02 {
  domaineId: string | null;
  tendanceId: string | null;
  valeurStable: string;
  valeurDepart: string;
  valeurArrivee: string;
  valeurMin: string;
  unite: string;
  conclusionIdx: number | null;
}

export const CHOIX_VIDE_S02: ChoixStation02 = {
  domaineId: null,
  tendanceId: null,
  valeurStable: '',
  valeurDepart: '',
  valeurArrivee: '',
  valeurMin: '',
  unite: '',
  conclusionIdx: null,
};

export interface DetailPiece {
  piece: string;
  points: number;
  max: number;
  ok: boolean;
  message: string;
}

export interface ResultatStation02 {
  score: number;
  ok: boolean;
  details: DetailPiece[];
  erreursPrecises: string[];
  phrase: string;
}

function domaineTemoin(defi: DefiGraphe) {
  return defi.domaines.find((d) => d.id === 'temoin') ?? defi.domaines[0];
}

function domaineCompare(defi: DefiGraphe) {
  return defi.domaines.find((d) => d.id !== domaineTemoin(defi)?.id) ?? defi.domaines[1] ?? defi.domaines[0];
}

function domaineInflexion(defi: DefiGraphe) {
  return defi.domaines[1] ?? defi.domaines[0];
}

export function domaineAttendu(defi: DefiGraphe): string {
  if (defi.type === 'barres') return domaineTemoin(defi)?.id ?? '';
  if (defi.type === 'double') return domaineInflexion(defi)?.id ?? defi.domaines[0]?.id ?? '';
  const changeant = defi.domaines.find((d) => d.tendanceAttendue !== 'stable');
  return changeant?.id ?? defi.domaines[defi.domaines.length - 1]?.id ?? '';
}

export function tendanceAttendue(defi: DefiGraphe, domaineId: string | null): string {
  if (defi.type === 'barres') {
    const ref = domaineTemoin(defi);
    const cmp = domaineCompare(defi);
    const refRaw = normaliserNombre(ref?.valeurAttendue ?? ref?.valeurDepartAttendue ?? '');
    const cmpRaw = normaliserNombre(cmp?.valeurAttendue ?? cmp?.valeurArriveeAttendue ?? '');
    const refNum = refRaw === '' ? Number.NaN : Number(refRaw);
    const cmpNum = cmpRaw === '' ? Number.NaN : Number(cmpRaw);
    const hasNums = Number.isFinite(refNum) && Number.isFinite(cmpNum);
    const expectedDir: 'hausse' | 'stable' | 'baisse' =
      cmp?.tendanceAttendue === 'hausse' || (hasNums && cmpNum > refNum)
        ? 'hausse'
        : cmp?.tendanceAttendue === 'stable' || (hasNums && cmpNum === refNum)
          ? 'stable'
          : 'baisse';
    const candidates =
      expectedDir === 'hausse'
        ? ['plus', 'hausse', 'superieur']
        : expectedDir === 'stable'
          ? ['egal', 'stable']
          : ['moins', 'baisse', 'inferieur'];
    const fallback = expectedDir === 'hausse' ? 'hausse' : expectedDir === 'stable' ? 'stable' : 'moins';
    return defi.tendancesChoix?.find((t) => candidates.includes(t.id))?.id ?? fallback;
  }
  if (defi.type === 'double') return defi.tendancesChoix?.find((t) => ['v','pic','montee_descente','hausse_baisse'].includes(t.id))?.id ?? defi.tendancesChoix?.[0]?.id ?? 'v';
  const d = defi.domaines.find((x) => x.id === domaineId);
  return d?.tendanceAttendue ?? defi.domaines[0]?.tendanceAttendue ?? 'baisse';
}

export function libelleTendance(defi: DefiGraphe, tendanceId: string | null): string {
  if (!tendanceId) return '[؟]';
  if (defi.tendancesChoix) return defi.tendancesChoix.find((t) => t.id === tendanceId)?.label ?? tendanceId;
  if (tendanceId === 'stable') return 'ثبات →';
  if (tendanceId === 'baisse') return 'تناقص ↘';
  if (tendanceId === 'hausse') return 'تزايد ↗';
  return tendanceId;
}

function normaliserNombre(v: string): string {
  const t = v.trim().replace(',', '.');
  const n = Number(t);
  if (!Number.isFinite(n) || t === '') return t;
  return String(n);
}

function memeNombre(a: string, b: string): boolean {
  return normaliserNombre(a) === normaliserNombre(b);
}

export function buildPhraseS02(defi: DefiGraphe, choix: ChoixStation02): string {
  const d = defi.domaines.find((x) => x.id === choix.domaineId);
  const domaineTxt = d?.labelCourt ?? d?.label ?? '[؟]';
  const un = choix.unite || '[؟]';
  if (defi.type === 'barres') {
    const ref = domaineTemoin(defi);
    const cmp = domaineCompare(defi);
    const refLabel = ref?.label ?? 'الشاهد';
    const cmpLabel = cmp?.label ?? 'المقارن';
    return `✍️ جملتك الحالية (حلّل): مقارنة بـ${refLabel} — ${cmpLabel} ${libelleTendance(defi, choix.tendanceId)} (${refLabel} [${choix.valeurDepart || '؟'}] و${cmpLabel} [${choix.valeurArrivee || '؟'}] ${un}).`;
  }
  if (defi.type === 'double') {
    return `✍️ جملتك الحالية (حلّل): ${libelleTendance(defi, choix.tendanceId)} — البداية [${choix.valeurDepart || '؟'}] عند التحوّل [${choix.valeurMin || '؟'}] النهاية [${choix.valeurArrivee || '؟'}] ${un} (نقطة التحول: ${domaineTxt}).`;
  }
  if (choix.tendanceId === 'stable') {
    return `✍️ جملتك الحالية (حلّل): في المجال [${domaineTxt}] تبقى ${defi.sujetLabel} ثابتة عند [${choix.valeurStable || '؟'}] [${un}].`;
  }
  const verbe = choix.tendanceId === 'hausse' ? 'ترتفع' : choix.tendanceId === 'baisse' ? 'تنخفض' : '[؟]';
  return `✍️ جملتك الحالية (حلّل): في المجال [${domaineTxt}] ${verbe} ${defi.sujetLabel} من [${choix.valeurDepart || '؟'}] إلى [${choix.valeurArrivee || '؟'}] [${un}].`;
}

export function etape2Complete(defi: DefiGraphe, choix: ChoixStation02): boolean {
  if (!choix.tendanceId || !choix.unite) return false;
  if (defi.type === 'barres') return Boolean(choix.valeurDepart && choix.valeurArrivee);
  if (defi.type === 'double') return Boolean(choix.valeurDepart && choix.valeurMin && choix.valeurArrivee);
  return choix.tendanceId === 'stable'
    ? Boolean(choix.valeurStable)
    : Boolean(choix.valeurDepart && choix.valeurArrivee);
}

export function validerStation02(defi: DefiGraphe, choix: ChoixStation02): ResultatStation02 {
  const details: DetailPiece[] = [];
  const erreursPrecises: string[] = [];
  const attenduDomaine = domaineAttendu(defi);
  const domaineOk = choix.domaineId === attenduDomaine;
  const labelDomaineAttendu = defi.domaines.find((d) => d.id === attenduDomaine)?.labelCourt ?? attenduDomaine;

  // ① التحديد / الشاهد (+0.25)
  let msg1 = `المجال المطلوب: ${labelDomaineAttendu}.`;
  if (!choix.domaineId) msg1 = 'اختر المجال أولًا (①).';
  else if (!domaineOk) {
    if (defi.type === 'barres') {
      const ref = domaineTemoin(defi);
      const refVal = ref?.valeurAttendue ?? ref?.valeurDepartAttendue ?? '';
      msg1 = `الشاهد المرجعي هو ${ref?.label ?? 'الشاهد'} (${refVal}) — قارن به الحالة الأخرى.`;
    } else if (defi.type === 'double') {
      const inf = domaineInflexion(defi);
      msg1 = `نقطة التحوّل هي ${inf?.label ?? labelDomaineAttendu} (${inf?.valeurArriveeAttendue ?? inf?.valeurAttendue ?? ''})، لا البداية ولا النهاية.`;
    } else {
      msg1 = `المجال المطلوب في التعليمة: ${labelDomaineAttendu}.`;
    }
  }
  details.push({ piece: '① التحديد / الشاهد', points: domaineOk ? 0.25 : 0, max: 0.25, ok: domaineOk, message: msg1 });
  if (!domaineOk) erreursPrecises.push(msg1);

  // ② الأرقام والوحدة (+0.50)
  const tendAtt = tendanceAttendue(defi, choix.domaineId);
  const tendOk = choix.tendanceId === tendAtt;
  const unOk = choix.unite === defi.uniteAttendue;
  let valeursOk = false;
  let msgValeurs = '';
  if (defi.type === 'barres') {
    const ref = domaineTemoin(defi);
    const cmp = domaineCompare(defi);
    const depAtt = ref?.valeurAttendue ?? ref?.valeurDepartAttendue ?? defi.valeurDepartAttendue;
    const arrAtt = cmp?.valeurAttendue ?? cmp?.valeurArriveeAttendue ?? defi.valeurArriveeAttendue;
    valeursOk = memeNombre(choix.valeurDepart, depAtt) && memeNombre(choix.valeurArrivee, arrAtt);
    msgValeurs = valeursOk ? 'القيمتان صحيحتان.' : `القيمتان المطلوبتان: ${ref?.label ?? 'الشاهد'} ${depAtt} و${cmp?.label ?? 'المقارن'} ${arrAtt}.`;
  } else if (defi.type === 'double') {
    const d0 = defi.domaines[0];
    const d1 = defi.domaines[1] ?? defi.domaines[0];
    const d2 = defi.domaines[2] ?? defi.domaines[defi.domaines.length - 1] ?? defi.domaines[0];
    const depAtt = d0?.valeurDepartAttendue ?? d0?.valeurAttendue ?? defi.valeurDepartAttendue;
    const minAtt = d1?.valeurArriveeAttendue ?? d1?.valeurAttendue ?? defi.valeurArriveeAttendue;
    const arrAtt = d2?.valeurArriveeAttendue ?? d2?.valeurAttendue ?? defi.valeurDepartAttendue;
    valeursOk = memeNombre(choix.valeurDepart, depAtt) && memeNombre(choix.valeurMin, minAtt) && memeNombre(choix.valeurArrivee, arrAtt);
    msgValeurs = valeursOk ? 'القيم الثلاث صحيحة.' : `القيم المطلوبة: البداية ${depAtt}، عند التحوّل ${minAtt}، النهاية ${arrAtt}.`;
  } else {
    const d = defi.domaines.find((x) => x.id === choix.domaineId) ?? defi.domaines.find((x) => x.id === attenduDomaine);
    const depAtt = d?.valeurDepartAttendue ?? d?.valeurAttendue ?? '';
    const arrAtt = d?.valeurArriveeAttendue ?? d?.valeurAttendue ?? '';
    valeursOk = choix.tendanceId === 'stable'
      ? memeNombre(choix.valeurStable, depAtt)
      : memeNombre(choix.valeurDepart, depAtt) && memeNombre(choix.valeurArrivee, arrAtt);
    msgValeurs = valeursOk
      ? 'القيم صحيحة.'
      : choix.tendanceId === 'stable'
        ? `عند الثبات، القيمة الوحيدة المطلوبة هنا: ${depAtt} ${defi.uniteAttendue}.`
        : `القيمتان المطلوبتان هنا: من ${depAtt} إلى ${arrAtt} ${defi.uniteAttendue}.`;
  }

  const piece2Ok = tendOk && valeursOk && unOk;
  const msgsPiege: string[] = [];
  if (!tendOk) {
    if (defi.type === 'barres' && choix.tendanceId === 'temps') {
      msgsPiege.push('هذه أعمدة وليست زمنًا! قارن بالشاهد فقط — ممنوع «يتناقص تدريجيًا مع الزمن» مع الأعمدة.');
    } else if (defi.type === 'double' && choix.tendanceId === 'stable') {
      msgsPiege.push('المنحنى ليس ثابتًا: هناك تغيّر ثمّ عودة، فليس ثباتًا.');
    } else if (defi.type === 'double' && choix.tendanceId === 'baisseContinue') {
      msgsPiege.push('الانخفاض ليس مستمرًا حتى النهاية: المنحنى يعود للارتفاع في النهاية.');
    } else {
      msgsPiege.push(`اتّجاه التغيّر غير صحيح: المطلوب «${libelleTendance(defi, tendAtt)}».`);
    }
  }
  if (!valeursOk) msgsPiege.push(msgValeurs);
  if (!choix.unite) msgsPiege.push('قيمة بلا وحدة = −0.25 ن: اختر الوحدة.');
  else if (!unOk) msgsPiege.push(`الوحدة غير مناسبة: المطلوب «${defi.uniteAttendue}».`);
  if (defi.type === 'courbe' && choix.tendanceId === tendAtt && valeursOk && unOk) {
    msgsPiege.push('القراءة صحيحة بالأرقام والوحدة.');
  }
  details.push({
    piece: '② الأرقام والوحدة',
    points: piece2Ok ? 0.5 : 0,
    max: 0.5,
    ok: piece2Ok,
    message: msgsPiege.join(' ') || msgValeurs,
  });
  if (!piece2Ok) erreursPrecises.push(...msgsPiege);

  // ③ الاستنتاج (+0.25)
  const concl = defi.conclusions?.[choix.conclusionIdx ?? -1];
  const conclOk = Boolean(concl?.correct);
  details.push({
    piece: '③ الاستنتاج',
    points: conclOk ? 0.25 : 0,
    max: 0.25,
    ok: conclOk,
    message: conclOk
      ? 'استنتاج جديد من المعطيات — صحيح.'
      : concl?.feedback ?? 'اختر الاستنتاج الجديد، لا تكرار الأرقام ولا تفسيرًا خارج «حلّل».',
  });
  if (!conclOk && concl?.feedback) erreursPrecises.push(concl.feedback);

  const score = Number(details.reduce((s, d) => s + d.points, 0).toFixed(2));
  return { score, ok: score >= 1, details, erreursPrecises, phrase: buildPhraseS02(defi, choix) };
}

export function phraseModele(defi: DefiGraphe): string {
  const bonne = defi.conclusions?.find((c) => c.correct)?.texte ?? defi.regleOr;
  return bonne;
}
