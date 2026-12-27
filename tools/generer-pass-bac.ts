#!/usr/bin/env bun
/**
 * Outil CLI privé vendeur — Générateur de codes Pass Bac (16 caractères Crockford Base32).
 *
 * JAMAIS inclus dans dist/ ni dans l'APK Android.
 * JAMAIS de secret codé en dur : fournir VITE_PASS_BAC_SECRET via l'environnement (.env.local) ou --secret.
 *
 * Exemples :
 *   bun tools/generer-pass-bac.ts --support EAF5-B68E
 *   bun tools/generer-pass-bac.ts --support EAF5-B68E --serial 42 --year 2027 --note "BaridiMob #1234"
 *   bun tools/generer-pass-bac.ts --verify XXXX-XXXX-XXXX-XXXX --support EAF5-B68E
 */

import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  PASS_BAC_BASE_YEAR,
  PASS_BAC_MAX_SERIAL,
  PASS_BAC_MIN_SERIAL,
  genererCodePassBac,
  normaliserCodeSupport,
  verifierCodePassBac,
} from '../src/utils/passBacCrypto';

const args = process.argv.slice(2);

function getArg(name: string): string | undefined {
  const idx = args.indexOf(`--${name}`);
  if (idx === -1 || idx + 1 >= args.length) return undefined;
  return args[idx + 1];
}

function hasFlag(name: string): boolean {
  return args.includes(`--${name}`);
}

const secret = (getArg('secret') ?? process.env.VITE_PASS_BAC_SECRET ?? '').trim();
if (secret.length < 16) {
  console.error(
    'Erreur : secret manquant ou trop court (< 16 caractères).\n' +
      'Définissez VITE_PASS_BAC_SECRET dans .env.local (chargé automatiquement par Bun) ou passez --secret <valeur>.',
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
if (!Number.isInteger(expiryYear) || expiryYear < PASS_BAC_BASE_YEAR || expiryYear > 2042) {
  console.error('Erreur : --year doit être un entier entre 2027 et 2042.');
  process.exit(1);
}

const privateDir = join(process.cwd(), 'private-licenses');
const counterPath = join(privateDir, 'counter.json');
const ledgerPath = join(privateDir, 'ledger.csv');

function readNextSerial(): number {
  if (!existsSync(counterPath)) return 1;
  try {
    const data = JSON.parse(readFileSync(counterPath, 'utf8')) as Record<string, number>;
    const last = data[String(expiryYear)] ?? 0;
    return last + 1;
  } catch {
    return 1;
  }
}

function saveLastSerial(serial: number): void {
  mkdirSync(privateDir, { recursive: true });
  let data: Record<string, number> = {};
  if (existsSync(counterPath)) {
    try {
      data = JSON.parse(readFileSync(counterPath, 'utf8')) as Record<string, number>;
    } catch {
      data = {};
    }
  }
  data[String(expiryYear)] = Math.max(data[String(expiryYear)] ?? 0, serial);
  writeFileSync(counterPath, JSON.stringify(data, null, 2), 'utf8');
}

const serialRaw = getArg('serial');
const serial = serialRaw ? Number(serialRaw) : readNextSerial();
if (!Number.isInteger(serial) || serial < PASS_BAC_MIN_SERIAL || serial > PASS_BAC_MAX_SERIAL) {
  console.error(`Erreur : --serial doit être un entier entre ${PASS_BAC_MIN_SERIAL} et ${PASS_BAC_MAX_SERIAL}.`);
  process.exit(1);
}

const code = genererCodePassBac({
  serial,
  expiryYear,
  supportCode,
  secret,
  mode: 0,
});

// Auto-vérification immédiate
const check = verifierCodePassBac({
  code,
  supportCode,
  secretOverride: secret,
});
if (!check.ok) {
  console.error('Échec critique d’auto-vérification :', check);
  process.exit(1);
}

const shouldLog = !hasFlag('no-log');
if (shouldLog) {
  mkdirSync(privateDir, { recursive: true });
  if (!existsSync(ledgerPath)) {
    appendFileSync(ledgerPath, 'timestamp,expiry_year,serial,support_code,code,note\n', 'utf8');
  }
  const note = (getArg('note') ?? '').replace(/[\r\n,"]+/g, ' ').trim();
  appendFileSync(
    ledgerPath,
    `${new Date().toISOString()},${expiryYear},${serial},${supportCode},${code},"${note}"\n`,
    'utf8',
  );
  if (!serialRaw) {
    saveLastSerial(serial);
  }
}

console.log('');
console.log('=== PASS BAC GÉNÉRÉ (PRIVÉ) ===');
console.log(`Session      : ${expiryYear - 1}-${expiryYear} (expire le 1er juillet ${expiryYear} à 00:00 UTC+1)`);
console.log(`Serial       : #${serial}`);
console.log(`رمز الدعم    : ${supportRaw.toUpperCase()}`);
console.log(`Code         : ${code}`);
console.log('');
console.log('Message prêt à envoyer :');
console.log(
  `مرحبا، هذا رمز تفعيل Pass Bac الخاص بهاتفك (${supportRaw.toUpperCase()}):\n` +
    `${code}\n` +
    `صالح حتى 1 جويلية ${expiryYear} (يخدم بلا إنترنت). بالتوفيق في البكالوريا!`,
);
console.log('');
