import type { FiliereBac } from '../utils/bacFigures';

export interface BacPackMeta {
  id: 'se-2018-2022' | 'm-2018-2022' | 'se-2013-2017' | 'm-2013-2017';
  filiere: FiliereBac;
  years: [number, number];
  filename: string;
  titleAr: string;
  noteAr?: string;
  sizeBytes: number;
  figureCount: number;
  subjects: string[];
  sha256: string;
  version: string;
}

export const BAC_PACKS_BASE_URL = (import.meta.env.VITE_BAC_PACKS_BASE_URL as string | undefined)?.replace(/\/$/, '') ?? '';

export const BAC_PACKS: readonly BacPackMeta[] = [
  { id: 'se-2018-2022', filiere: 'se', years: [2018, 2022], filename: 'se-2018-2022.zip', titleAr: 'حزمة 2018–2022 (المنهجية الحديثة)', sizeBytes: 0, figureCount: 0, subjects: [], sha256: '', version: '0' },
  { id: 'm-2018-2022', filiere: 'm', years: [2018, 2022], filename: 'm-2018-2022.zip', titleAr: 'حزمة 2018–2022 (المنهجية الحديثة)', sizeBytes: 0, figureCount: 0, subjects: [], sha256: '', version: '0' },
  { id: 'se-2013-2017', filiere: 'se', years: [2013, 2017], filename: 'se-2013-2017.zip', titleAr: 'حزمة 2013–2017 (أرشيف الأفكار)', noteAr: 'أفكار علمية ممتازة قبل إصلاح 2018 (قد يختلف شكل التمرين عن الباك الحالي)', sizeBytes: 0, figureCount: 0, subjects: [], sha256: '', version: '0' },
  { id: 'm-2013-2017', filiere: 'm', years: [2013, 2017], filename: 'm-2013-2017.zip', titleAr: 'حزمة 2013–2017 (أرشيف الأفكار)', noteAr: 'أفكار علمية ممتازة قبل إصلاح 2018 (قد يختلف شكل التمرين عن الباك الحالي)', sizeBytes: 0, figureCount: 0, subjects: [], sha256: '', version: '0' },
];

export function getPackMetaForEntry(filiere: FiliereBac, annee: number): BacPackMeta | null {
  return BAC_PACKS.find((p) => p.filiere === filiere && annee >= p.years[0] && annee <= p.years[1]) ?? null;
}
