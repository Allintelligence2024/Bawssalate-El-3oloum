#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const bacDir = path.join(root, 'public', 'bac');
const manifestPath = path.join(bacDir, 'manifest.json');

function readManifest() {
  if (!fs.existsSync(manifestPath)) return { entries: [], completedSubjects: [] };
  const raw = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  if (Array.isArray(raw)) return { entries: raw, completedSubjects: [] };
  return { entries: Array.isArray(raw.entries) ? raw.entries : [], completedSubjects: Array.isArray(raw.completedSubjects) ? raw.completedSubjects : [] };
}

function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  const out = [];
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name);
    const st = fs.statSync(p);
    if (st.isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out;
}

const manifest = readManifest();
const entries = manifest.entries;
const alerts = [];
const files = walk(bacDir);
const webps = files.filter((f) => f.toLowerCase().endsWith('.webp'));
const bad = files.filter((f) => /\.(pdf|png|jpe?g)$/i.test(f));
for (const f of bad) alerts.push(`Fichier interdit dans public/bac: ${path.relative(root, f).replace(/\\/g, '/')}`);

const byId = new Map();
let totalBytes = 0;
for (const e of entries) {
  if (!e || typeof e !== 'object') { alerts.push('Entrée manifest invalide'); continue; }
  if (byId.has(e.id)) alerts.push(`Doublon id: ${e.id}`);
  byId.set(e.id, e);
  const p = path.join(root, 'public', e.path.replace(/^\/+/, ''));
  if (!fs.existsSync(p)) alerts.push(`Fichier manquant: ${e.path}`);
  else totalBytes += fs.statSync(p).size;
  if (e.width < 350) alerts.push(`Largeur < 350px: ${e.id} (${e.width}px)`);
  if (e.sizeKb > 110) alerts.push(`Poids > 110Ko: ${e.id} (${e.sizeKb}Ko)`);
  if (!/^bac\/(se|m)\/20\d{2}-s[12]\/ex[123]-doc\d+(-[abc])?\.webp$/.test(e.path)) alerts.push(`Path hors convention: ${e.path}`);
  if (e.annee >= 2023 && e.annee <= 2026 && e.storage !== 'bundled') alerts.push(`storage doit être bundled pour 2023-2026: ${e.id}`);
}

for (const f of webps) {
  const rel = path.relative(path.join(root, 'public'), f).replace(/\\/g, '/');
  const expected = `bac/${rel.slice('bac/'.length)}`;
  const found = entries.some((e) => e.path === expected);
  if (!found) alerts.push(`WebP orphelin (absent du manifest): ${expected}`);
  const y = /\/bac\/(?:se|m)\/(20\d{2})-s[12]\//.exec(`/${expected}`);
  if (y && Number(y[1]) >= 2013 && Number(y[1]) <= 2022) {
    alerts.push(`Figure 2013-2022 interdite dans public/bac (doit aller dans bac-packs-src): ${expected}`);
  }
}
for (const e of entries) {
  if (e.annee >= 2013 && e.annee <= 2022) alerts.push(`Entrée manifest 2013-2022 interdite dans public/bac: ${e.id}`);
}

const totalMb = totalBytes / 1024 / 1024;
if (totalMb > 8.0) alerts.push(`Poids total embarqué ${totalMb.toFixed(2)} Mo > 8.0 Mo (hard cap)`);

const bySubject = new Map();
for (const e of entries) {
  const k = `${e.filiere}-${e.annee}-s${e.sujet}`;
  const s = bySubject.get(k) || { key: k, count: 0, kb: 0, maxKb: 0 };
  s.count += 1; s.kb += Number(e.sizeKb || 0); s.maxKb = Math.max(s.maxKb, Number(e.sizeKb || 0));
  bySubject.set(k, s);
}

console.log(`BAC figures: ${entries.length} figure(s), ${bySubject.size} sujet(s), total ${totalMb.toFixed(2)} Mo`);
for (const s of [...bySubject.values()].sort((a,b)=>a.key.localeCompare(b.key))) {
  console.log(` - ${s.key}: ${s.count} figs, ${s.kb.toFixed(1)} Ko, max ${s.maxKb.toFixed(1)} Ko`);
}
if (totalMb > 6.0) console.log(`⚠️ Budget cible dépassé: ${totalMb.toFixed(2)} Mo > 6.0 Mo (cible)`);
if (alerts.length) {
  console.log('ALERTES:');
  for (const a of alerts) console.log(` - ${a}`);
  process.exit(1);
}
console.log('Aucune alerte.');
