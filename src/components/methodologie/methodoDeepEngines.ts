import type {
  ConnecteurRaisonnement,
  DefiGraphe,
  DefiNoteOfficielle,
  TendanceAnalyse,
} from '../../data/methodologie/academie8Min';

export const LIBELLE_TENDANCE: Record<TendanceAnalyse, string> = {
  hausse: 'تزايد ↗',
  stable: 'ثبات →',
  baisse: 'تناقص ↘',
};

export const LIBELLE_CONNECTEUR: Record<ConnecteurRaisonnement, string> = {
  inhibe: 'يُثبّط ✕',
  active: 'يُنشّط ↑',
  conduit: 'يؤدّي إلى →',
  neutre: 'لا يؤثّر ○',
};

export const ORDRE_CONNECTEURS: readonly ConnecteurRaisonnement[] = ['neutre', 'inhibe', 'active', 'conduit'];

export function connecteurSuivant(c: ConnecteurRaisonnement): ConnecteurRaisonnement {
  const i = ORDRE_CONNECTEURS.indexOf(c);
  return ORDRE_CONNECTEURS[(i + 1) % ORDRE_CONNECTEURS.length];
}

/** Projection Y explicite SVG: val=yMax en haut (petit y), val=yMin en bas (grand y). */
export function projectionY(val: number, opts: { yMin: number; yMax: number; plotTop: number; plotHeight: number }): number {
  const { yMin, yMax, plotTop, plotHeight } = opts;
  const range = yMax - yMin === 0 ? 1 : yMax - yMin;
  return plotTop + (1 - (val - yMin) / range) * plotHeight;
}

export interface ChoixAnalyse {
  domaineId: string | null;
  tendance: TendanceAnalyse | null;
  valeur: string;
  unite: string;
  valeurDepart?: string;
  valeurArrivee?: string;
  // compat ancien flux (points) — ignorés par la lecture guidée v2
  pointId?: string | null;
}

export interface ResultatAnalyse {
  ok: boolean;
  phrase: string;
  erreurs: string[];
}

function verbeTendance(t: TendanceAnalyse | null): string {
  if (t === 'stable') return 'تبقى';
  if (t === 'baisse') return 'تنخفض';
  if (t === 'hausse') return 'ترتفع';
  return '؟';
}

export function buildAnalysisSentence(defi: DefiGraphe, choix: ChoixAnalyse): ResultatAnalyse {
  const domaine = defi.domaines.find((d) => d.id === choix.domaineId);
  const un = choix.unite || '?';
  const stable = choix.tendance === 'stable';
  // En mode ثبات: une seule valeur (عند:) suffit — valeurArrivee ignorée.
  const vd = (stable ? choix.valeur : choix.valeurDepart) || '?';
  const va = stable ? vd : choix.valeurArrivee || '?';
  const domaineTxt = domaine?.labelCourt ?? domaine?.label ?? '?';
  const phrase = stable
    ? `✍️ جملتك: في المجال [${domaineTxt}] تبقى ${defi.sujetLabel} ثابتة عند [${vd}] [${un}].`
    : `✍️ جملتك: في المجال [${domaineTxt}] ${verbeTendance(choix.tendance)} ${defi.sujetLabel} من [${vd}] إلى [${va}] [${un}].`;

  const erreurs: string[] = [];
  if (!choix.domaineId || !domaine) {
    erreurs.push('اختر المجال أولًا (1): قبل NAD⁺ أم بعد إضافة NAD⁺؟');
  } else {
    const depAtt = domaine.valeurDepartAttendue ?? domaine.valeurAttendue;
    const arrAtt = domaine.valeurArriveeAttendue ?? domaine.valeurAttendue;
    if (!choix.tendance) erreurs.push('اختر التغيّر (2): ثبات أم انخفاض أم ارتفاع؟');
    else if (choix.tendance !== domaine.tendanceAttendue)
      erreurs.push(`التغيّر غير صحيح في مجال «${domaine.label}»: المطلوب «${LIBELLE_TENDANCE[domaine.tendanceAttendue]}».`);
    if (!choix.valeur && !choix.valeurDepart) erreurs.push('اختر القيمة (3) من المنحنى.');
    else {
      const dep = stable ? choix.valeur : choix.valeurDepart;
      if (dep && dep !== depAtt) erreurs.push(`قيمة البداية غير دقيقة في مجال «${domaine.label}»: اقرأها من المنحنى (المطلوب ${depAtt}).`);
      if (!stable) {
        if (!choix.valeurArrivee) erreurs.push('اختر قيمة الوصول (إلى:) من المنحنى.');
        else if (choix.valeurArrivee !== arrAtt) erreurs.push(`قيمة الوصول غير دقيقة في مجال «${domaine.label}»: اقرأها من المنحنى (المطلوب ${arrAtt}).`);
      }
    }
  }
  if (!choix.unite) erreurs.push('قيمة بلا وحدة = −0.25 ن: اختر الوحدة.');
  else if (choix.unite !== defi.uniteAttendue) erreurs.push(`الوحدة غير مناسبة: المطلوب «${defi.uniteAttendue}».`);

  return { ok: erreurs.length === 0, phrase, erreurs };
}

export interface ResultatRaisonnement {
  ok: boolean;
  indexFaux: number | null;
  message: string;
}

export function simulateReasoning(
  defi: { entites: readonly string[]; connecteursAttendus: readonly ConnecteurRaisonnement[]; contradictions: Readonly<Record<string, string>> },
  connecteurs: readonly ConnecteurRaisonnement[],
): ResultatRaisonnement {
  for (let i = 0; i < defi.connecteursAttendus.length; i++) {
    const attendu = defi.connecteursAttendus[i];
    const choisi = connecteurs[i] ?? 'neutre';
    if (choisi !== attendu) {
      const cle = `${i}:${choisi}`;
      const message =
        defi.contradictions[cle] ??
        `السهم ${i + 1} لا يطابق أرقام الوثيقة: راجع الربط بين «${defi.entites[i]}» و«${defi.entites[i + 1]}».`;
      return { ok: false, indexFaux: i, message };
    }
  }
  return { ok: true, indexFaux: null, message: '' };
}

export interface ChoixNoteOfficielle {
  segmentsChoisis: readonly string[];
  noteChoisie: number;
}

export interface ResultatNoteOfficielle {
  noteReelle: number;
  delta: number;
  exact: boolean;
  fauxPositifs: string[];
  fautesManquees: string[];
  explications: string[];
}

export function noteReelleDefi(defi: DefiNoteOfficielle): number {
  const totalCout = defi.segments.reduce((s, seg) => s + seg.cout, 0);
  return Math.max(0, Number((2 - totalCout).toFixed(2)));
}

export function gradeCopyChallenge(defi: DefiNoteOfficielle, choix: ChoixNoteOfficielle): ResultatNoteOfficielle {
  const reelle = noteReelleDefi(defi);
  const fautifs = defi.segments.filter((s) => s.cout > 0).map((s) => s.id);
  const choisis = new Set(choix.segmentsChoisis);
  const fauxPositifs = [...choisis].filter((id) => !fautifs.includes(id));
  const fautesManquees = fautifs.filter((id) => !choisis.has(id));
  const explications: string[] = [
    `العلامة الرسمية: ${reelle.toFixed(2)} / 2`,
    `علامتك أنت: ${Number(choix.noteChoisie).toFixed(2)} / 2`,
  ];
  for (const seg of defi.segments) {
    if (seg.cout > 0) explications.push(`−${seg.cout.toFixed(2)} ن: ${seg.explication}`);
  }
  if (reelle === 2) explications.push('نسخة بلا أيّ خطأ: عدم اختيار أيّ قطعة هو الجواب الصحيح.');
  const exact = fauxPositifs.length === 0 && fautesManquees.length === 0 && Math.abs(choix.noteChoisie - reelle) < 1e-9;
  return {
    noteReelle: reelle,
    delta: Number((choix.noteChoisie - reelle).toFixed(2)),
    exact,
    fauxPositifs,
    fautesManquees,
    explications,
  };
}
