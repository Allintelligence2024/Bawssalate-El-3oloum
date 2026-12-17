// Moteur partagé anti-hasard & anti-stress des 4 stations المنهجية (v1).
// Règles invariables: échec doux (ambre), file de revanche, complétion seulement après revanche,
// max 2 boucles de revanche puis copie modèle au 3e essai.

export interface DefiRef {
  id: string;
}

export interface EtatRevanche {
  file: string[];
  loops: Record<string, number>;
  terminees: string[];
}

export function creerEtatRevanche(): EtatRevanche {
  return { file: [], loops: {}, terminees: [] };
}

export function ajouterALaRevanche(etat: EtatRevanche, id: string): EtatRevanche {
  if (etat.file.includes(id)) return etat;
  return { ...etat, file: [...etat.file, id] };
}

export function incrementerBoucleRevanche(etat: EtatRevanche, id: string): EtatRevanche {
  return { ...etat, loops: { ...etat.loops, [id]: (etat.loops[id] ?? 0) + 1 } };
}

export function bouclesDeRevanche(etat: EtatRevanche, id: string): number {
  return etat.loops[id] ?? 0;
}

export function doitMontrerModele(etat: EtatRevanche, id: string): boolean {
  return bouclesDeRevanche(etat, id) >= 3;
}

export function marquerRevancheReussie(etat: EtatRevanche, id: string): EtatRevanche {
  return {
    ...etat,
    file: etat.file.filter((x) => x !== id),
    terminees: etat.terminees.includes(id) ? etat.terminees : [...etat.terminees, id],
  };
}

export function fileRevancheVide(etat: EtatRevanche): boolean {
  return etat.file.length === 0;
}

export function titreEnTeteStation(nbDefis: number): string {
  return nbDefis <= 3 ? '3 دقائق · 3 تحدّيات · بلا كتابة' : '3 دقائق · 4 تحدّيات · بلا كتابة';
}

export type StatutStationHonnnete = 'متقَنة' | 'أُكملت — أعدها لاحقًا لتثبيتها';

export function statutStationHonnnete(reussiPremierCoupSansAide: boolean, avecAide: boolean): StatutStationHonnnete {
  return reussiPremierCoupSansAide && !avecAide ? 'متقَنة' : 'أُكملت — أعدها لاحقًا لتثبيتها';
}

export interface BlocPlanDefi {
  id: string;
  label: string;
  obligatoire: boolean;
}

export function blocsObligatoires(blocs: readonly BlocPlanDefi[]): string[] {
  return blocs.filter((b) => b.obligatoire).map((b) => b.id);
}

export function planEstValide(blocs: readonly BlocPlanDefi[], cocheChoisies: readonly string[]): boolean {
  const attendus = new Set(blocsObligatoires(blocs));
  const choisis = new Set(cocheChoisies);
  if (attendus.size !== choisis.size) return false;
  for (const id of attendus) if (!choisis.has(id)) return false;
  return true;
}

export function jetonsValides(jetonsAttendus: readonly string[], selection: readonly string[]): boolean {
  const attendus = new Set(jetonsAttendus);
  const choisis = new Set(selection);
  if (attendus.size !== choisis.size) return false;
  for (const id of attendus) if (!choisis.has(id)) return false;
  return true;
}

export function correspondanceJetons(
  jetons: readonly string[],
  attendus: readonly string[],
  selection: readonly string[],
): Array<{ jeton: string; etat: 'trouve' | 'oublie' | 'decoratif' | 'neutre' }> {
  const att = new Set(attendus);
  const sel = new Set(selection);
  return jetons.map((jeton) => {
    if (att.has(jeton) && sel.has(jeton)) return { jeton, etat: 'trouve' as const };
    if (att.has(jeton)) return { jeton, etat: 'oublie' as const };
    if (sel.has(jeton)) return { jeton, etat: 'decoratif' as const };
    return { jeton, etat: 'neutre' as const };
  });
}
