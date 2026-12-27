#!/usr/bin/env node
/**
 * Vérification bloquante de VITE_PASS_BAC_SECRET avant un build Release APK.
 * Refuse un secret manquant, trop court (< 32 caractères) ou contenant un marqueur dev/placeholder.
 */

import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

function readSecretFromEnvLocal(filePath) {
  if (!existsSync(filePath)) return '';
  const content = readFileSync(filePath, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIdx = line.indexOf('=');
    if (eqIdx === -1) continue;
    const key = line.slice(0, eqIdx).trim();
    if (key !== 'VITE_PASS_BAC_SECRET') continue;
    let val = line.slice(eqIdx + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1).trim();
    }
    return val;
  }
  return '';
}

const fromEnv = (process.env.VITE_PASS_BAC_SECRET ?? '').trim();
const envLocalPath = resolve(process.cwd(), '.env.local');
const fromFile = fromEnv ? '' : readSecretFromEnvLocal(envLocalPath);
const secret = fromEnv || fromFile;
const source = fromEnv ? 'process.env' : '.env.local';

if (!secret) {
  console.error(
    'ERREUR RELEASE : VITE_PASS_BAC_SECRET est introuvable (ni dans process.env ni dans .env.local).',
  );
  process.exit(1);
}

if (secret.length < 32) {
  console.error(
    `ERREUR RELEASE : VITE_PASS_BAC_SECRET (${source}) fait ${secret.length} caractères (minimum requis : 32).`,
  );
  process.exit(1);
}

const upper = secret.toUpperCase();
if (upper.includes('DEV-ONLY') || upper.includes('REMPLACER')) {
  console.error(
    `ERREUR RELEASE : VITE_PASS_BAC_SECRET (${source}) contient un marqueur interdit (DEV-ONLY ou REMPLACER).`,
  );
  process.exit(1);
}

console.log(
  `OK : VITE_PASS_BAC_SECRET valide (source : ${source}, longueur : ${secret.length} caractères).`,
);
