#!/usr/bin/env bun
/**
 * Build offline BAC figure packs (2013–2022 + 2017x) for Cloudflare R2.
 * 100% Bun + fflate (zero Python).
 *
 * Usage:
 *   bun tools/bac-studio/build_packs.ts
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { zipSync, type Zippable } from 'fflate';
import { buildLabelAr, parseWebpDimensions, type FiliereBac } from './manifest.ts';

const ROOT = path.resolve(import.meta.dir, '..', '..');
const SRC = path.join(ROOT, 'bac-packs-src');
const DIST = path.join(ROOT, 'dist-packs');
const PUBLIC_META = path.join(ROOT, 'public', 'bac', 'packs-meta.json');

interface PackDef {
  id: string;
  filiere: FiliereBac;
  years: [number, number];
  filename: string;
  titleAr: string;
  noteAr?: string;
}

const PACKS: PackDef[] = [
  {
    id: 'se-2018-2022',
    filiere: 'se',
    years: [2018, 2022],
    filename: 'se-2018-2022.zip',
    titleAr: 'حزمة 2018–2022 (المنهجية الحديثة)',
  },
  {
    id: 'm-2018-2022',
    filiere: 'm',
    years: [2018, 2022],
    filename: 'm-2018-2022.zip',
    titleAr: 'حزمة 2018–2022 (المنهجية الحديثة)',
  },
  {
    id: 'se-2013-2017',
    filiere: 'se',
    years: [2013, 2017],
    filename: 'se-2013-2017.zip',
    titleAr: 'حزمة 2013–2017 (أرشيف الأفكار)',
    noteAr: 'أفكار علمية ممتازة قبل إصلاح 2018 (قد يختلف شكل التمرين عن الباك الحالي)',
  },
  {
    id: 'm-2013-2017',
    filiere: 'm',
    years: [2013, 2017],
    filename: 'm-2013-2017.zip',
    titleAr: 'حزمة 2013–2017 (أرشيف الأفكار)',
    noteAr: 'أفكار علمية ممتازة قبل إصلاح 2018 (قد يختلف شكل التمرين عن الباك الحالي)',
  },
];

const FOLDER_RE = /^(20\d{2})(x)?-s([12])$/;
const FILE_RE = /^ex([123])-doc(\d+)(?:-([abc]))?\.webp$/;

interface PackEntry {
  id: string;
  filiere: FiliereBac;
  annee: number;
  session?: 'exceptionnelle';
  sujet: 1 | 2;
  exercice: 1 | 2 | 3;
  doc: number;
  figure?: 'a' | 'b' | 'c';
  path: string;
  labelAr: string;
  width: number;
  height: number;
  sizeKb: number;
  storage: 'pack';
}

function sha256(buf: Uint8Array): string {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function collectEntries(pack: PackDef): Array<{ entry: PackEntry; arc: string; abs: string }> {
  const base = path.join(SRC, pack.filiere);
  if (!fs.existsSync(base)) return [];
  const [y0, y1] = pack.years;
  const out: Array<{ entry: PackEntry; arc: string; abs: string }> = [];

  for (const folder of fs.readdirSync(base).sort()) {
    const fm = FOLDER_RE.exec(folder);
    if (!fm) continue;
    const year = Number(fm[1]);
    const isExc = fm[2] === 'x';
    const sujet = Number(fm[3]) as 1 | 2;
    if (year < y0 || year > y1) continue;

    const dir = path.join(base, folder);
    if (!fs.statSync(dir).isDirectory()) continue;

    for (const name of fs.readdirSync(dir).sort()) {
      const m = FILE_RE.exec(name);
      if (!m) continue;
      const ex = Number(m[1]) as 1 | 2 | 3;
      const doc = Number(m[2]);
      const fig = (m[3] || undefined) as 'a' | 'b' | 'c' | undefined;
      const abs = path.join(dir, name);
      const bytes = new Uint8Array(fs.readFileSync(abs));
      const info = parseWebpDimensions(bytes);
      const suffix = fig ? `-${fig}` : '';
      const arc = `${pack.filiere}/${folder}/${name}`;
      const id = `${pack.filiere}-${folder}-ex${ex}-doc${doc}${suffix}`;

      out.push({
        arc,
        abs,
        entry: {
          id,
          filiere: pack.filiere,
          annee: year,
          ...(isExc ? { session: 'exceptionnelle' as const } : {}),
          sujet,
          exercice: ex,
          doc,
          ...(fig ? { figure: fig } : {}),
          path: `bac/${arc}`,
          labelAr: buildLabelAr(doc, fig),
          width: info.width,
          height: info.height,
          sizeKb: Math.round((bytes.byteLength / 1024) * 10) / 10,
          storage: 'pack',
        },
      });
    }
  }
  return out;
}

fs.mkdirSync(DIST, { recursive: true });
const metas = [];

for (const pack of PACKS) {
  const items = collectEntries(pack);
  if (items.length === 0) {
    console.log(`SKIP ${pack.id}: aucune figure source`);
    metas.push({ ...pack, sizeBytes: 0, figureCount: 0, subjects: [], sha256: '', version: '0' });
    continue;
  }

  const zipInput: Zippable = {};
  for (const it of items) {
    zipInput[it.arc] = [new Uint8Array(fs.readFileSync(it.abs)), { level: 0 }]; // WebP already compressed
  }
  const manifestJson = JSON.stringify(
    { packId: pack.id, version: '1', entries: items.map((i) => i.entry) },
    null,
    2,
  );
  zipInput['pack-manifest.json'] = [new TextEncoder().encode(manifestJson), { level: 6 }];

  const zipped = zipSync(zipInput);
  const zipPath = path.join(DIST, pack.filename);
  fs.writeFileSync(zipPath, zipped);

  const hash = sha256(zipped);
  const subjects = [...new Set(items.map((i) => i.arc.split('/')[1]))].sort();
  const sizeMb = zipped.byteLength / 1024 / 1024;
  console.log(`OK ${pack.id}: ${items.length} figs, ${subjects.length} sujets, ${sizeMb.toFixed(2)} Mo, sha256=${hash.slice(0, 12)}...`);
  if (sizeMb > 6.5) console.log(`ALERTE: ${pack.id} dépasse 6.5 Mo (${sizeMb.toFixed(2)} Mo)`);

  metas.push({
    id: pack.id,
    filiere: pack.filiere,
    years: pack.years,
    filename: pack.filename,
    titleAr: pack.titleAr,
    ...(pack.noteAr ? { noteAr: pack.noteAr } : {}),
    sizeBytes: zipped.byteLength,
    figureCount: items.length,
    subjects,
    sha256: hash,
    version: '1',
  });
}

const catalog = { version: 1, generatedAt: new Date().toISOString(), packs: metas };
fs.writeFileSync(path.join(DIST, 'packs-catalog.json'), JSON.stringify(catalog, null, 2) + '\n', 'utf8');
fs.mkdirSync(path.dirname(PUBLIC_META), { recursive: true });
fs.writeFileSync(PUBLIC_META, JSON.stringify(catalog, null, 2) + '\n', 'utf8');
console.log(`Catalog: dist-packs/packs-catalog.json + public/bac/packs-meta.json`);
