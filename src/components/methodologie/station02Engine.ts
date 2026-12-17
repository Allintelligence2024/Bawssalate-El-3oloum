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

export function domaineAttendu(defi: DefiGraphe): string {
  if (defi.id === 'g-p53a') return 'apres';
  if (defi.id === 'g-co2') return 'temoin';
  if (defi.id === 'g-mais') return 'p20';
  return defi.domaines[0]?.id ?? '';
}

export function tendanceAttendue(defi: DefiGraphe, domaineId: string | null): string {
  if (defi.type === 'barres') return 'moins';
  if (defi.type === 'double') return 'v';
  const d = defi.domaines.find((x) => x.id === domaineId);
  return d?.tendanceAttendue ?? 'baisse';
}

export function libelleTendance(defi: DefiGraphe, tendanceId: string | null): string {
  if (!tendanceId) return '[؟]';
  if (defi.tendancesChoix) return defi.tendancesChoix.find((t) => t.id === tendanceId)?.label ?? tendanceId;
  if (tendanceId === 'stable') return 'ثبات →';
  if (tendanceId === 'baisse') return 'تناقص ↘';
  if (tendanceId === 'hausse') return 'تزايد ↗';
  return tendanceId;
}

export function buildPhraseS02(defi: DefiGraphe, choix: ChoixStation02): string {
  const d = defi.domaines.find((x) => x.id === choix.domaineId);
  const domaineTxt = d?.labelCourt ?? d?.label ?? '[؟]';
  const un = choix.unite || '[؟]';
  if (defi.type === 'barres') {
    return `✍️ جملتك الحالية (حلّل): مقارنة بالشاهد — النبات المعالَج ${libelleTendance(defi, choix.tendanceId)} (الشاهد [${choix.valeurDepart || '؟'}] والمعالَج [${choix.valeurArrivee || '؟'}] ${un}).`;
  }
  if (defi.type === 'double') {
    return `✍️ جملتك الحالية (حلّل): ${libelleTendance(defi, choix.tendanceId)} — البداية [${choix.valeurDepart || '؟'}] أدنى قيمة [${choix.valeurMin || '؟'}] النهاية [${choix.valeurArrivee || '؟'}] ${un} (نقطة التحول: ${domaineTxt}).`;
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
    msg1 =
      defi.type === 'barres'
        ? 'الشاهد المرجعي هو النبات غير المعالَج (25) — قارن به الحالة المعالَجة.'
        : defi.type === 'double'
          ? 'نقطة التحوّل هي 20 سا (أدنى قيمة 7.5)، لا البداية ولا النهاية.'
          : 'المجال المطلوب في التعليمة: من ز1 إلى ز2 (بعد إضافة NAD⁺).';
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
    valeursOk = choix.valeurDepart === '25' && choix.valeurArrivee === '2';
    msgValeurs = valeursOk ? 'القيمتان صحيحتان.' : 'القيمتان المطلوبتان: الشاهد 25 والمعالَج 2.';
  } else if (defi.type === 'double') {
    valeursOk = choix.valeurDepart === '15' && choix.valeurMin === '7.5' && choix.valeurArrivee === '15';
    msgValeurs = valeursOk ? 'القيم الثلاث صحيحة.' : 'القيم المطلوبة: البداية 15، أدنى قيمة 7.5، النهاية 15.';
  } else {
    const d = defi.domaines.find((x) => x.id === choix.domaineId) ?? defi.domaines.find((x) => x.id === attenduDomaine);
    const depAtt = d?.valeurDepartAttendue ?? d?.valeurAttendue ?? '';
    const arrAtt = d?.valeurArriveeAttendue ?? d?.valeurAttendue ?? '';
    valeursOk = choix.tendanceId === 'stable'
      ? choix.valeurStable === depAtt
      : choix.valeurDepart === depAtt && choix.valeurArrivee === arrAtt;
    msgValeurs = valeursOk
      ? 'القيم صحيحة.'
      : choix.tendanceId === 'stable'
        ? `عند ثبات، القيمة الوحيدة المطلوبة هنا: ${depAtt} ${defi.uniteAttendue}.`
        : `القيمتان المطلوبتان هنا: من ${depAtt} إلى ${arrAtt} ${defi.uniteAttendue}.`;
  }

  const piece2Ok = tendOk && valeursOk && unOk;
  const msgsPiege: string[] = [];
  if (!tendOk) {
    if (defi.type === 'barres' && choix.tendanceId === 'temps') {
      msgsPiege.push('هذه أعمدة وليست زمنًا! قارن بالشاهد فقط — ممنوع «يتناقص تدريجيًا مع الزمن» مع الأعمدة.');
    } else if (defi.type === 'double' && choix.tendanceId === 'stable') {
      msgsPiege.push('المنحنى ليس ثابتًا: انخفض إلى 7.5 ثمّ عاد إلى 15 (تناقص ثمّ عودة).');
    } else if (defi.type === 'double' && choix.tendanceId === 'baisseContinue') {
      msgsPiege.push('الانخفاض ليس مستمرًا حتى الانعدام: المنحنى يعود إلى 15 في النهاية.');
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
