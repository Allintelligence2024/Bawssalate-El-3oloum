import type { DefiEnquete, DefiGraphe, DefiPochesV2, DefiTexteSchemaV2 } from './academie8Min';
import { BANQUE_U1 } from './banque/u1';
import { BANQUE_U2 } from './banque/u2';
import { BANQUE_U3 } from './banque/u3';
import { BANQUE_U4 } from './banque/u4';
import { BANQUE_U5 } from './banque/u5';
import { BANQUE_U6 } from './banque/u6';
import { BANQUE_U7 } from './banque/u7';
import { BANQUE_U8 } from './banque/u8';
import { BANQUE_U9 } from './banque/u9';
import { BANQUE_U10 } from './banque/u10';
import { BANQUE_U11 } from './banque/u11';

export { BANQUE_U1, BANQUE_U2, BANQUE_U3, BANQUE_U4, BANQUE_U5, BANQUE_U6, BANQUE_U7, BANQUE_U8, BANQUE_U9, BANQUE_U10, BANQUE_U11 };

export type BanqueEngine = 'poches' | 'squelette' | 'stylo' | 'texte_schema';

export type BanqueDefi =
  | { id: string; uniteId: string; unitId: string; engine: 'poches'; titre: string; duree: string; ideeBac: string; defi: DefiPochesV2 }
  | { id: string; uniteId: string; unitId: string; engine: 'squelette'; titre: string; duree: string; ideeBac: string; defi: DefiGraphe }
  | { id: string; uniteId: string; unitId: string; engine: 'stylo'; titre: string; duree: string; ideeBac: string; defi: DefiEnquete }
  | { id: string; uniteId: string; unitId: string; engine: 'texte_schema'; titre: string; duree: string; ideeBac: string; defi: DefiTexteSchemaV2 };

export interface BanqueUnite {
  id: string;
  domaineId: 'd1' | 'd2' | 'd3';
  titre: string;
  defis: BanqueDefi[];
}

export interface BanqueDomaine {
  id: 'd1' | 'd2' | 'd3';
  label: string;
  unites: string[];
}

export const BANQUE_DOMAINES: BanqueDomaine[] = [
  { id: 'd1', label: 'المجال 1 · البروتينات', unites: ['u1', 'u2', 'u3', 'u4', 'u5'] },
  { id: 'd2', label: 'المجال 2 · الطاقة', unites: ['u6', 'u7', 'u8'] },
  { id: 'd3', label: 'المجال 3 · التكتونية', unites: ['u9', 'u10', 'u11'] },
];

const BANQUE_META: Array<Pick<BanqueUnite, 'id' | 'domaineId' | 'titre'>> = [
  { id: 'u1', domaineId: 'd1', titre: 'تركيب البروتين' },
  { id: 'u2', domaineId: 'd1', titre: 'البنية والوظيفة' },
  { id: 'u3', domaineId: 'd1', titre: 'النشاط الإنزيمي' },
  { id: 'u4', domaineId: 'd1', titre: 'الدفاع عن الذات' },
  { id: 'u5', domaineId: 'd1', titre: 'الاتصال العصبي' },
  { id: 'u6', domaineId: 'd2', titre: 'التركيب الضوئي' },
  { id: 'u7', domaineId: 'd2', titre: 'التنفّس الخلوي وإنتاج ATP' },
  { id: 'u8', domaineId: 'd2', titre: 'وحدة إثرائية: توظيف المكتسبات الطاقوية' },
  { id: 'u9', domaineId: 'd3', titre: 'النشاط التكتوني للصفائح' },
  { id: 'u10', domaineId: 'd3', titre: 'بنية الكرة الأرضية' },
  { id: 'u11', domaineId: 'd3', titre: 'البنيات الجيولوجية الناتجة عن النشاط التكتوني' },
];

const BANQUE_PAR_UNITE: BanqueDefi[][] = [
  BANQUE_U1,
  BANQUE_U2,
  BANQUE_U3,
  BANQUE_U4,
  BANQUE_U5,
  BANQUE_U6,
  BANQUE_U7,
  BANQUE_U8,
  BANQUE_U9,
  BANQUE_U10,
  BANQUE_U11,
];

export const BANQUE_UNITES: BanqueUnite[] = BANQUE_META.map((meta, i) => ({
  ...meta,
  defis: BANQUE_PAR_UNITE[i] ?? [],
}));

export const BANQUE_STORAGE_KEY = 'methodo_unit_bank_v1';

export function lireProgressionBanque(): Record<string, true> {
  try {
    const raw = localStorage.getItem(BANQUE_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object') return {};
    return parsed as Record<string, true>;
  } catch {
    return {};
  }
}

export function marquerDefiBanqueReussi(id: string): Record<string, true> {
  const prev = lireProgressionBanque();
  const next = { ...prev, [id]: true as const };
  try {
    localStorage.setItem(BANQUE_STORAGE_KEY, JSON.stringify(next));
  } catch { /* ignore */ }
  return next;
}

export function compterDefisReussis(uniteId: string, prog: Record<string, true>): number {
  const unite = BANQUE_UNITES.find((u) => u.id === uniteId);
  if (!unite) return 0;
  return unite.defis.filter((d) => prog[d.id]).length;
}

export function getBanqueUnite(uniteId: string): BanqueUnite | undefined {
  return BANQUE_UNITES.find((u) => u.id === uniteId);
}
