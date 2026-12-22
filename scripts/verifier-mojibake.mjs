import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join, extname } from 'node:path';

const ROOT = 'src';
const EXTS = new Set(['.ts', '.tsx', '.js', '.jsx', '.mjs', '.css', '.html', '.json']);

// Prompt-specified typical UTF-8 corruption sequences: Ø, Ù, Ã, â€, ï»¿, U+FFFD
const BAD = [
  { name: 'U+FFFD replacement', re: /\uFFFD/g },
  { name: 'BOM (U+FEFF)', re: /\uFEFF/g },
  { name: 'Mojibake Ã/Ø/Ù/Â/Ð', re: /[ÃØÙÂÐ][\u0080-\u00BF\u00C0-\u00FF\u0152\u0153\u0160\u0161\u0178\u017D\u017E\u0192\u02C6\u02DC\u2013\u2014\u2018\u2019\u201A\u201C\u201D\u201E\u2020\u2021\u2022\u2026\u2030\u2039\u203A\u20AC\u2122]/g },
  { name: 'Mojibake â€ (smart quotes/dashes)', re: /â[€™€œ�\u009d€“—€¢¦„¡¬°¹º»¼½¾¿˜™š›œžŸ]/g },
  { name: 'Mojibake CP437/CP850 (Arabic/arrows/symbols)', re: /┘[\u00E0-\u00FFêèäé]|Ï[\u00BA-\u00FF]|Ô[åïÇ]|[┌┐└┘├┤┬┴┼]/g },
];

function walk(dir) {
  const out = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...walk(p));
    else if (EXTS.has(extname(e.name))) out.push(p);
  }
  return out;
}

const files = walk(ROOT);
if (existsSync('package.json')) files.push('package.json');
const problems = [];
for (const file of files) {
  const text = readFileSync(file, 'utf8');
  const hits = [];
  for (const { name, re } of BAD) {
    const m = text.match(re);
    if (m) hits.push(`${name}×${m.length}`);
  }
  if (hits.length > 0) problems.push({ file: file.replace(/\\/g, '/'), hits });
}

console.log('--- verifier:mojibake ---');
console.log(`Scanned ${files.length} files under ${ROOT}/ (+ package.json)`);
console.log(`Corrupted files: ${problems.length}`);
for (const p of problems) console.log(` - ${p.file}: ${p.hits.join(', ')}`);
if (problems.length > 0) {
  console.log('RESULT: FAIL');
  process.exit(1);
}
console.log('RESULT: OK');
