#!/usr/bin/env node
// Garde-fou Lot 0 — intégrité des défis méthodo fusionnés (academie8Min + banque/u1..u11).
// Usage : node scripts/verifier-banque-defis.mjs  (exit 1 au moindre défaut)
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const UNITES = Array.from({ length: 11 }, (_, i) => `u${i + 1}`);
const STATION_OF_ENGINE = { poches: 'S01', squelette: 'S02', stylo: 'S03', texte_schema: 'S04' };

function* stringsOf(v) {
  if (typeof v === 'string') yield v;
  else if (Array.isArray(v)) for (const x of v) yield* stringsOf(x);
  else if (v && typeof v === 'object') for (const x of Object.values(v)) yield* stringsOf(x);
}

function correctTextsOf(station, defi) {
  const out = [];
  const push = (arr) => { for (const c of arr ?? []) if (c && c.correct) out.push(String(c.texte ?? '')); };
  if (station === 'S01') push(defi.choixPiege);
  else if (station === 'S02') push(defi.conclusions);
  else if (station === 'S03' || station === 'S04') for (const e of defi.etapes ?? []) push(e.choix);
  return out;
}

function qcmSetsOf(station, defi) {
  const sets = [];
  const add = (arr, label) => { if (Array.isArray(arr) && arr.length >= 2) sets.push({ label, arr }); };
  if (station === 'S01') add(defi.choixPiege, 'S01 choixPiege');
  else if (station === 'S02') add(defi.conclusions, 'S02 conclusions');
  else if (station === 'S03' || station === 'S04') (defi.etapes ?? []).forEach((e, i) => add(e.choix, `${station} etape${i + 1}`));
  return sets;
}

function normalizeTitle(s) {
  return String(s ?? '')
    .replace(/[ً-ٰٟ]/g, '')
    .replace(/ـ/g, '')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

async function main() {
  const vite = await createServer({ root: ROOT, server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  const problems = [];
  const fail = (scope, msg) => problems.push(`[FAIL] ${scope}: ${msg}`);

  try {
    const acad = await vite.ssrLoadModule('/src/data/methodologie/academie8Min.ts');
    const banque = await vite.ssrLoadModule('/src/data/methodologie/banqueUnitesMethodo.ts');

    const entries = [];
    const addAcad = (station, arr) => {
      for (const defi of arr ?? []) {
        entries.push({
          station,
          id: defi.id,
          unitId: defi.unitId,
          titre: defi.titre ?? defi.probleme ?? defi.consigne ?? defi.requis ?? defi.id,
          defi,
        });
      }
    };
    addAcad('S01', acad.DEFIS_POCHES_V2);
    addAcad('S02', acad.GRAPH_DEFIS);
    addAcad('S03', acad.ENQUETE_DEFIS);
    addAcad('S04', acad.DEFIS_TEXTE_SCHEMA_V2);
    for (const unit of banque.BANQUE_UNITES ?? []) {
      for (const env of unit.defis ?? []) {
        entries.push({
          station: STATION_OF_ENGINE[env.engine] ?? env.engine,
          id: env.defi?.id ?? env.id,
          unitId: env.unitId,
          titre: env.titre,
          defi: env.defi,
        });
      }
    }

    // --- IDs & unités ---
    const seenIds = new Map();
    for (const e of entries) {
      if (seenIds.has(e.id)) fail('ids', `id en doublon: ${e.id} (${seenIds.get(e.id)} / ${e.station})`);
      seenIds.set(e.id, e.station);
      if (!UNITES.includes(e.unitId)) fail('unitId', `${e.id}: unitId invalide ou absent (${String(e.unitId)})`);
    }
    // titres quasi identiques
    const normTitres = entries.map((e) => ({ id: e.id, norm: normalizeTitle(e.titre), words: new Set(normalizeTitle(e.titre).split(' ').filter(Boolean)) }));
    for (let i = 0; i < normTitres.length; i++) {
      for (let j = i + 1; j < normTitres.length; j++) {
        const a = normTitres[i], b = normTitres[j];
        if (!a.norm || !b.norm) continue;
        if (a.norm === b.norm) { fail('titres', `titre identique: ${a.id} / ${b.id}`); continue; }
        const inter = [...a.words].filter((w) => b.words.has(w)).length;
        const union = new Set([...a.words, ...b.words]).size;
        if (union > 0 && inter / union >= 0.9) fail('titres', `titre quasi identique (Jaccard ${(inter / union).toFixed(2)}): ${a.id} / ${b.id}`);
      }
    }

    for (const e of entries) {
      const allText = [...stringsOf(e.defi)].join('\n');
      const corrects = correctTextsOf(e.station, e.defi);
      const correctText = corrects.join('\n');

      // --- ONEC global ---
      if (allText.includes('ربّما')) fail('ONEC', `${e.id}: occurrence « ربّما » interdite`);
      if (allText.includes('هذا يدلّ على')) fail('ONEC', `${e.id}: occurrence « هذا يدلّ على » interdite`);

      // --- S02 conclusions correctes ---
      if (e.station === 'S02') {
        for (const c of corrects) {
          for (const bad of ['لأنّ', 'بسبب', 'يعود ذلك إلى']) {
            if (c.includes(bad)) fail('S02-causal', `${e.id}: conclusion correcte causale (« ${bad} »)`);
          }
          if (e.defi.type === 'barres') {
            for (const bad of ['يتناقص', 'يتزايد']) {
              if (c.includes(bad)) fail('S02-barres', `${e.id}: comparaison barres correcte contient « ${bad} »`);
            }
          }
        }
      }

      // --- NADPH / NADH par unité ---
      if (e.unitId === 'u6') {
        if (/NADPH(?!,\s*H⁺)/.test(allText)) fail('u6-NADPH', `${e.id}: NADPH nu (exiger « NADPH, H⁺ »)`);
        if (correctText.includes('NADH, H⁺')) fail('u6-NADH', `${e.id}: « NADH, H⁺ » dans une réponse correcte u6`);
      }
      if (e.unitId === 'u7') {
        if (/NADH(?!,\s*H⁺)/.test(allText)) fail('u7-NADH', `${e.id}: NADH nu (exiger « NADH, H⁺ »)`);
        if (correctText.includes('NADPH, H⁺')) fail('u7-NADPH', `${e.id}: « NADPH, H⁺ » dans une réponse correcte u7`);
      }

      // --- Anti-triche longueurs QCM ---
      for (const set of qcmSetsOf(e.station, e.defi)) {
        const correct = set.arr.find((c) => c.correct);
        const distractors = set.arr.filter((c) => !c.correct);
        if (!correct || distractors.length === 0) { fail('qcm', `${e.id} ${set.label}: pas de bonne réponse/distracteur`); continue; }
        const lenC = String(correct.texte ?? '').trim().length;
        const meanD = distractors.reduce((a, c) => a + String(c.texte ?? '').trim().length, 0) / distractors.length;
        if (meanD > 0 && lenC > 1.75 * meanD) {
          fail('anti-triche', `${e.id} ${set.label}: bonne réponse ${lenC} car. > 1.75× moyenne distracteurs (${meanD.toFixed(1)})`);
        }
      }

      // --- S01 structurel ---
      if (e.station === 'S01') {
        const jetons = new Set(e.defi.consigneJetons ?? []);
        const groups = e.defi.strict?.requiredGroups ?? [];
        if (groups.length < 2) fail('S01', `${e.id}: moins de 2 requiredGroups`);
        for (const g of groups) {
          for (const t of g.tokenIds ?? []) if (!jetons.has(t)) fail('S01', `${e.id}: tokenId requis absent de la consigne: ${t}`);
        }
        for (const t of e.defi.strict?.toleratedTokenIds ?? []) {
          if (!jetons.has(t)) fail('S01', `${e.id}: toleratedTokenId absent de la consigne: ${t}`);
        }
      }

      // --- S02 structurel ---
      if (e.station === 'S02') {
        const vals = (e.defi.courbeValeurs ?? []).map((p) => Number(p.val));
        const expected = [];
        for (const d of e.defi.domaines ?? []) expected.push(d.valeurAttendue, d.valeurDepartAttendue, d.valeurArriveeAttendue);
        for (const ev of expected) {
          if (ev === undefined || ev === null || ev === '') continue;
          const n = Number(ev);
          if (!Number.isFinite(n)) continue;
          if (!vals.some((v) => Math.abs(v - n) < 1e-9)) fail('S02-valeurs', `${e.id}: valeur attendue ${ev} absente de courbeValeurs`);
        }
        const yMax = Number(e.defi.yMax);
        if (Number.isFinite(yMax) && vals.length > 0 && yMax < Math.max(...vals)) fail('S02-echelle', `${e.id}: yMax ${yMax} < valeur max ${Math.max(...vals)}`);
      }

      // --- S04 structurel ---
      if (e.station === 'S04') {
        for (const seg of e.defi.segmentsCopie ?? []) {
          const just = seg.explication ?? seg.justification ?? '';
          if (Number(seg.cout) > 0 && !String(just).trim()) fail('S04', `${e.id}: segment fautif ${seg.id} sans justification ONEC`);
        }
        const total = (e.defi.etapes ?? []).reduce((a, s) => a + (Number(s.points) || 0), 0);
        if (Math.abs(total * 4 - Math.round(total * 4)) > 1e-9) fail('S04', `${e.id}: total points ${total} non multiple de 0.25`);
      }
    }

    // --- Matrice de couverture ---
    console.log('Unité | S01 | S02 | S03 | S04 | Total | Cible (>=10)');
    let grand = 0;
    const perStation = { S01: 0, S02: 0, S03: 0, S04: 0 };
    for (const u of UNITES) {
      const counts = ['S01', 'S02', 'S03', 'S04'].map((s) => entries.filter((e) => e.unitId === u && e.station === s).length);
      const total = counts.reduce((a, b) => a + b, 0);
      grand += total;
      counts.forEach((c, i) => { perStation[['S01', 'S02', 'S03', 'S04'][i]] += c; });
      console.log(`${u} | ${counts[0]} | ${counts[1]} | ${counts[2]} | ${counts[3]} | ${total} | ${total >= 10 ? 'OK' : 'NON'}`);
    }
    console.log(`TOTAL | ${perStation.S01} | ${perStation.S02} | ${perStation.S03} | ${perStation.S04} | ${grand} | défis fusionnés`);
  } finally {
    await vite.close();
  }

  if (problems.length > 0) {
    console.log(`\n--- verifier-banque-defis: ${problems.length} problème(s) ---`);
    for (const p of problems.slice(0, 80)) console.log(p);
    if (problems.length > 80) console.log(`… et ${problems.length - 80} autres`);
    console.log('RESULT: FAIL');
    process.exit(1);
  }
  console.log('\nRESULT: OK');
}

main().catch((e) => { console.error(e); process.exit(1); });
