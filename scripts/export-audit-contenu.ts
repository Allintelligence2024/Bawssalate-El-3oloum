// scripts/export-audit-contenu.ts
// Audit automatisé du contenu SVT 3AS & arabe (6 catégories du Lot 0).
import fs from 'node:fs';
import path from 'node:path';
import { UNITES } from '../src/data/programme';
import { obtenirQuizOr } from '../src/data/masariReels';
import { BAC_UNIVERSEL_8 } from '../src/data/bac/universel';
import { DATA_TEXTE_ET_SCHEMA } from '../src/data/methodologie/academie8Min';

interface ResultatCategorie {
  categorie: number;
  nom: string;
  occurrences: number;
  details: string[];
}

function listerHtmlLecons(): string[] {
  const dir = path.resolve('public/lecons');
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.html'))
    .sort()
    .map((f) => path.join(dir, f));
}

function auditCategorie1Typographie(): ResultatCategorie {
  const details: string[] = [];
  let count = 0;

  for (const full of listerHtmlLecons()) {
    const txt = fs.readFileSync(full, 'utf8');
    const sansCode = txt
      .replace(/<style[\s\S]*?<\/style>/gi, '')
      .replace(/<script[\s\S]*?<\/script>/gi, '')
      .replace(/<!--[\s\S]*?-->/g, '');
    const plain = sansCode.replace(/<[^>]+>/g, '');
    const m = plain.match(/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF»\)][ \t]+[:؟]/g);
    if (m && m.length > 0) {
      count += m.length;
      details.push(`${path.basename(full)}: ${m.length}`);
    }
  }

  for (const rel of ['src/data/lessonGoldSummaries.ts', 'src/data/schemasSvt.ts']) {
    const txt = fs.readFileSync(path.resolve(rel), 'utf8');
    const m = txt.match(/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF»\)][ \t]+[:؟]/g);
    if (m && m.length > 0) {
      count += m.length;
      details.push(`${rel}: ${m.length}`);
    }
  }

  return {
    categorie: 1,
    nom: 'Typographie arabe (espaces avant : / ؟)',
    occurrences: count,
    details,
  };
}

function auditCategorie2FuitesLangue(): ResultatCategorie {
  const details: string[] = [];
  const checks: { file: string; re: RegExp; label: string }[] = [
    { file: 'src/data/qcmLecons.ts', re: /\breversible\b/g, label: 'reversible' },
    { file: 'src/data/corriges/c2026.ts', re: /ويظهر Edema\./g, label: 'ويظهر Edema.' },
    { file: 'public/lecons/phase21_chapitres_41_42.html', re: /\bKthafa\b/g, label: 'Kthafa' },
    { file: 'public/lecons/phase10_chapitres_19_20.html', re: />Pain\s*↓</g, label: 'Pain ↓' },
    { file: 'public/lecons/phase12_chapitres_23_24.html', re: /chimioautotrophie/g, label: 'chimioautotrophie' },
    { file: 'src/data/glossaire.ts', re: /ar:\s*'(Introns|Exons)'/g, label: 'Introns/Exons nus' },
  ];

  let count = 0;
  for (const c of checks) {
    const txt = fs.readFileSync(path.resolve(c.file), 'utf8');
    const m = txt.match(c.re);
    if (m) {
      count += m.length;
      details.push(`${c.file} (${c.label}: ${m.length})`);
    }
  }

  // Vérifier les sous-titres SVG français cassés / non traduits
  const frenchSvgRe =
    /<text[^>]*y="62"[^>]*>[^<]*(?:Activit|irréversibilit|sécrét|d’électrons|d’énergie|hydraté|occupé|chimioautotrophie|matrice mitocondriale|complexe immune)[^<]*<\/text>/gi;
  for (const full of listerHtmlLecons()) {
    const txt = fs.readFileSync(full, 'utf8');
    const m = txt.match(frenchSvgRe);
    if (m) {
      count += m.length;
      details.push(`${path.basename(full)} (SVG FR: ${m.length})`);
    }
  }

  return {
    categorie: 2,
    nom: 'Fuites de langue & sous-titres SVG FR',
    occurrences: count,
    details,
  };
}

function auditCategorie3MethodoEtTerminologie(): ResultatCategorie {
  const details: string[] = [];
  let count = 0;

  // Contradiction hypothèses (ربّما / يُحتمل prescrits dans les 3 fichiers ciblés)
  for (const rel of [
    'src/data/methodologie/attenduVerbes.ts',
    'src/data/glossaireMoustakchif.ts',
    'src/utils/readinessEngine.ts',
  ]) {
    const txt = fs.readFileSync(path.resolve(rel), 'utf8');
    const m = txt.match(/ربّ?ما|يُحتمل/g);
    if (m) {
      count += m.length;
      details.push(`${rel} (ربّما/يُحتمل: ${m.length})`);
    }
  }

  // Hors-programme المتممة & terminologie 3AS + cohérence méthodologie/coach/audio (Lot 1)
  const svtChecks: { file: string; re: RegExp; label: string }[] = [
    { file: 'public/lecons/phase12_chapitres_23_24.html', re: /المرحلة المحبة للضوء/g, label: 'المرحلة المحبة للضوء' },
    { file: 'src/data/drills/domaine2.ts', re: /الستروما|ستروما|الثيلاكويدات|ثيلاكويدات|\+NADP|\bO2\b|\bCO2\b/g, label: 'terminologie/formules domaine2' },
    { file: 'src/data/drills/domaine1.ts', re: /المتمّ?مة/g, label: 'المتممة domaine1' },
    { file: 'src/data/drills/niveau3.ts', re: /المتمّ?مة/g, label: 'المتممة niveau3' },
    { file: 'src/data/mourchid.ts', re: /هذا يدلّ على أنّ/g, label: 'mourchid «هذا يدلّ على أنّ»' },
    { file: 'src/data/methodologie/attenduVerbes.ts', re: /في انتظار مراجعة أستاذ/g, label: 'attenduVerbes mention brouillon' },
    { file: 'src/data/methodologie/kitfiMethodo.ts', re: /أكتب المعادلة|الأدائى/g, label: 'kitfiMethodo orthographe' },
    { file: 'src/data/audioMourchid.ts', re: /الموقع النشط|يُنهار المناعة|اللمفاويات التائية القاتلة|الإنترلوكين الثاني|البرنس اللدن فوقها|المغماتيت/g, label: 'audioMourchid terminologie/grammaire' },
    { file: 'src/data/moustakchifCoach.ts', re: /صيّاد الفخاخ|التمارين القصوى|مختبر الإجابة|إحماء الأسئلة الثلاثة|جسر الوحدة/g, label: 'moustakchifCoach écrans fantômes' },
  ];
  for (const c of svtChecks) {
    const txt = fs.readFileSync(path.resolve(c.file), 'utf8');
    const m = txt.match(c.re);
    if (m) {
      count += m.length;
      details.push(`${c.file} (${c.label}: ${m.length})`);
    }
  }

  // Station 04 : explications whyAr non vides pour les pièges + whyArrowsAr chaîne texte (jamais itérée caractère par caractère)
  for (const d of DATA_TEXTE_ET_SCHEMA.texte.clozeDistracteurs) {
    if (!DATA_TEXTE_ET_SCHEMA.texte.whyAr[d]?.trim()) {
      count++;
      details.push(`station04:texte whyAr vide (${d})`);
    }
  }
  for (const d of DATA_TEXTE_ET_SCHEMA.schema.distracteurs) {
    if (!DATA_TEXTE_ET_SCHEMA.schema.whyAr[d]?.trim()) {
      count++;
      details.push(`station04:schema whyAr vide (${d})`);
    }
  }
  if (typeof DATA_TEXTE_ET_SCHEMA.schema.whyArrowsAr !== 'string' || !DATA_TEXTE_ET_SCHEMA.schema.whyArrowsAr.trim()) {
    count++;
    details.push('station04:schema whyArrowsAr invalide');
  }

  return {
    categorie: 3,
    nom: 'Contradiction ربّما & terminologie 3AS / hors-programme',
    occurrences: count,
    details,
  };
}

function auditCategorie4MasariQuizUnicite(): ResultatCategorie {
  const details: string[] = [];
  const questions = new Map<string, string[]>();

  for (const u of UNITES) {
    const qJalon = obtenirQuizOr({ type: 'jalon', uniteId: u.id });
    const qDirect = obtenirQuizOr({ type: 'lecon', id: u.id });
    if (qJalon.question !== qDirect.question) {
      details.push(`${u.id}: écart jalon vs accès direct`);
    }
    const list = questions.get(qJalon.question) ?? [];
    list.push(u.id);
    questions.set(qJalon.question, list);
  }

  let dupes = 0;
  for (const [q, ids] of questions.entries()) {
    if (ids.length > 1) {
      dupes += ids.length - 1;
      details.push(`Doublon [${ids.join(', ')}]: ${q.slice(0, 60)}`);
    }
  }

  return {
    categorie: 4,
    nom: 'Duplication quiz masariReels (u1..u11)',
    occurrences: dupes + details.filter((d) => d.includes('écart')).length,
    details,
  };
}

function auditCategorie5Nadph(): ResultatCategorie {
  const details: string[] = [];
  let count = 0;

  const files: string[] = [];
  function walk(dir: string) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      if (e.name === '__tests__' || e.name === 'node_modules') continue;
      const p = path.join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else if (/\.(ts|tsx|html)$/.test(e.name) && !e.name.includes('.test.')) files.push(p);
    }
  }
  walk(path.resolve('src/data'));
  walk(path.resolve('public/lecons'));

  for (const f of files) {
    const rel = path.relative(process.cwd(), f);
    const lines = fs.readFileSync(f, 'utf8').split('\n');
    let fileBare = 0;
    let fileDup = 0;
    for (const line of lines) {
      if (line.includes('termes:')) continue;
      const bare = line.match(/\bNADPH\b(?!\s*,\s*H[⁺+])/g);
      if (bare) fileBare += bare.length;
      const dup = line.match(/NADPH\s*,\s*H[⁺+]\s*,\s*H[⁺+]/g);
      if (dup) fileDup += dup.length;
    }
    if (fileBare > 0) {
      count += fileBare;
      details.push(`${rel}: ${fileBare} NADPH nu(s)`);
    }
    if (fileDup > 0) {
      count += fileDup;
      details.push(`${rel}: ${fileDup} doublon(s) NADPH, H⁺, H⁺`);
    }
  }

  return {
    categorie: 5,
    nom: 'Uniformisation NADPH → NADPH, H⁺',
    occurrences: count,
    details,
  };
}

function auditCategorie6DoublonsBacHypothesis(): ResultatCategorie {
  const details: string[] = [];
  let count = 0;

  for (const sujet of Object.values(BAC_UNIVERSEL_8)) {
    for (const exo of Object.values(sujet)) {
      if (!exo || !Array.isArray(exo.questions)) continue;
      for (const q of exo.questions) {
        for (const a of q.ateliers) {
          if (a.kind !== 'hypothesis') continue;
          const justes = new Set(a.motsJustes.map((m) => m.trim()));
          for (const piege of a.motsPieges) {
            if (justes.has(piege.trim())) {
              count++;
              details.push(`${a.id}: doublon «${piege}»`);
            }
          }
        }
      }
    }
  }

  return {
    categorie: 6,
    nom: 'Doublons critiques Bac (Hypothesis)',
    occurrences: count,
    details,
  };
}

const resultats: ResultatCategorie[] = [
  auditCategorie1Typographie(),
  auditCategorie2FuitesLangue(),
  auditCategorie3MethodoEtTerminologie(),
  auditCategorie4MasariQuizUnicite(),
  auditCategorie5Nadph(),
  auditCategorie6DoublonsBacHypothesis(),
];

console.log('=== AUDIT CONTENU SVT 3AS & ARABE (6 CATÉGORIES) ===');
console.log('| Cat | Catégorie | Occurrences | Statut |');
console.log('|-----|-----------|-------------|--------|');
for (const r of resultats) {
  const statut = r.occurrences === 0 ? '✅ OK (0)' : `❌ ${r.occurrences}`;
  console.log(`| ${r.categorie} | ${r.nom} | ${r.occurrences} | ${statut} |`);
}

const total = resultats.reduce((acc, r) => acc + r.occurrences, 0);
if (total > 0) {
  console.log('\nDétails :');
  for (const r of resultats) {
    if (r.details.length > 0) {
      console.log(`- Cat ${r.categorie}: ${r.details.join(' ; ')}`);
    }
  }
  process.exitCode = 1;
} else {
  console.log('\n✅ 0 anomalie sur les 6 catégories.');
}
