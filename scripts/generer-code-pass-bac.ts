#!/usr/bin/env bun
/**
 * CLI privé vendeur — Générateur & vérificateur de codes Pass Bac (16 caractères Crockford Base32).
 *
 * JAMAIS inclus dans dist/ ni dans l'APK Android.
 * Lit VITE_PASS_BAC_SECRET depuis process.env ou .env.local (zéro secret intégré).
 *
 * Commandes :
 *   bun scripts/generer-code-pass-bac.ts --support EAF5-B68E [--tier=sciences|math] [--year 2027] [--serial 1] [--note "Ahmed Oran"]
 *   bun scripts/generer-code-pass-bac.ts --verify XXXX-XXXX-XXXX-XXXX --support EAF5-B68E
 */

import { appendFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import {
  PASS_BAC_BASE_YEAR,
  PASS_BAC_MAX_SERIAL,
  PASS_BAC_MAX_YEAR,
  PASS_BAC_MIN_SERIAL,
  genererCodePassBac,
  normaliserCodeSupport,
  verifierCodePassBac,
  type PassBacTier,
} from '../src/utils/passBacCrypto.ts';

function readSecretFromEnvLocal(filePath: string): string {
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

function getSecret(): string {
  const fromEnv = (process.env.VITE_PASS_BAC_SECRET ?? '').trim();
  if (fromEnv) return fromEnv;
  return readSecretFromEnvLocal(resolve(process.cwd(), '.env.local'));
}

const args = process.argv.slice(2);

function getArg(name: string): string | undefined {
  const prefix = `--${name}=`;
  const eq = args.find((a) => a.startsWith(prefix));
  if (eq) return eq.slice(prefix.length);
  const idx = args.indexOf(`--${name}`);
  if (idx === -1 || idx + 1 >= args.length) return undefined;
  return args[idx + 1];
}

function hasFlag(name: string): boolean {
  return args.includes(`--${name}`);
}

const secret = getSecret();
if (secret.length < 16) {
  console.error(
    'Erreur : VITE_PASS_BAC_SECRET manquant ou trop court (< 16 caractères).\n' +
      'Définissez-le dans process.env ou dans .env.local.',
  );
  process.exit(1);
}

const supportRaw = getArg('support');
if (!supportRaw) {
  console.error('Erreur : --support <رمز الدعم> est obligatoire (ex. --support EAF5-B68E).');
  process.exit(1);
}
const supportCode = normaliserCodeSupport(supportRaw);
if (!supportCode) {
  console.error('Erreur : --support invalide.');
  process.exit(1);
}

const verifyCode = getArg('verify');
if (verifyCode) {
  const res = verifierCodePassBac({
    code: verifyCode,
    supportCode,
    secretOverride: secret,
  });
  console.log(JSON.stringify(res, null, 2));
  process.exit(res.ok ? 0 : 1);
}

const yearRaw = getArg('year');
const expiryYear = yearRaw ? Number(yearRaw) : PASS_BAC_BASE_YEAR;
if (!Number.isInteger(expiryYear) || expiryYear < PASS_BAC_BASE_YEAR || expiryYear > PASS_BAC_MAX_YEAR) {
  console.error(
    `Erreur : --year doit être un entier entre ${PASS_BAC_BASE_YEAR} et ${PASS_BAC_MAX_YEAR}.`,
  );
  process.exit(1);
}

const privateDir = join(process.cwd(), 'private-licenses');
const csvPath = join(privateDir, `ventes-${expiryYear}.csv`);

function readNextSerialFromCsv(filePath: string): number {
  if (!existsSync(filePath)) return 1;
  const lines = readFileSync(filePath, 'utf8')
    .split(/\r?\n/)
    .slice(1)
    .filter((l) => l.trim().length > 0);
  let maxSerial = 0;
  for (const line of lines) {
    const cols = line.split(',');
    // Format: timestamp,year,serial,support_code,code,note
    const s = Number(cols[2]);
    if (Number.isInteger(s) && s > maxSerial) maxSerial = s;
  }
  return maxSerial + 1;
}

const serialRaw = getArg('serial');
const serial = serialRaw ? Number(serialRaw) : readNextSerialFromCsv(csvPath);
if (!Number.isInteger(serial) || serial < PASS_BAC_MIN_SERIAL || serial > PASS_BAC_MAX_SERIAL) {
  console.error(
    `Erreur : --serial doit être un entier entre ${PASS_BAC_MIN_SERIAL} et ${PASS_BAC_MAX_SERIAL}.`,
  );
  process.exit(1);
}

const tierRaw = (getArg('tier') ?? 'sciences').trim().toLowerCase();
if (tierRaw !== 'sciences' && tierRaw !== 'math') {
  console.error('Erreur : --tier doit être "sciences" (500 دج) ou "math" (300 دج).');
  process.exit(1);
}
const tier: PassBacTier = tierRaw;
const amountDa = tier === 'math' ? 300 : 500;
const packLabel = tier === 'math' ? 'باقة شعبة الرياضيات' : 'باقة العلوم التجريبية';

const code = genererCodePassBac({
  serial,
  expiryYear,
  supportCode,
  secret,
  tier,
});

const check = verifierCodePassBac({
  code,
  supportCode,
  secretOverride: secret,
});
if (!check.ok || check.tier !== tier) {
  console.error('Échec critique d’auto-vérification :', check);
  process.exit(1);
}

const note = (getArg('note') ?? '').replace(/[\r\n,"]+/g, ' ').trim();
if (!hasFlag('no-log')) {
  mkdirSync(privateDir, { recursive: true });
  if (!existsSync(csvPath)) {
    appendFileSync(csvPath, 'timestamp,year,serial,support_code,code,note\n', 'utf8');
  }
  appendFileSync(
    csvPath,
    `${new Date().toISOString()},${expiryYear},${serial},${supportCode},${code},"${tier} (${amountDa} DA) ${note}"\n`,
    'utf8',
  );
}

console.log('');
console.log('=== PASS BAC GÉNÉRÉ (PRIVÉ) ===');
console.log(`Filière      : ${packLabel} (${tier}) — ${amountDa} دج`);
console.log(`Session      : ${expiryYear - 1}-${expiryYear} (expire le 1er juillet ${expiryYear} à 00:00 UTC+1)`);
console.log(`Serial       : #${serial}`);
console.log(`رمز الدعم    : ${supportRaw.toUpperCase()}`);
console.log(`Code         : ${code}`);
if (note) console.log(`Note         : ${note}`);
if (!hasFlag('no-log')) console.log(`Journal CSV  : private-licenses/ventes-${expiryYear}.csv`);
console.log('');
console.log('Message WhatsApp prêt à copier :');
console.log(
  `مرحبا، هذا رمز تفعيل ${packLabel} (${amountDa} دج) الخاص بهاتفك (${supportRaw.toUpperCase()}):\n` +
    `${code}\n` +
    `صالح حتى 1 جويلية ${expiryYear} (يخدم بلا إنترنت). بالتوفيق في البكالوريا!`,
);
console.log('');
