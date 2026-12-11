// src/utils/v5OneRoad.node-test.ts
// اختبارات بنية V5 «طريق واحد» (node:test):
//   1. الرئيسية بلا تكديس (زر واحد رئيسي + زرّان سريعان فقط، بلا خطة 30 يومًا ولا شبكة إيقاع الأسبوع)
//   2. دخول مباشر إلى السؤال 1 بلا شاشات إعداد (ExamenReadiness · ModeYoutubeCompanion · Fakh)
//   3. قاعدة 80/20 في «الباك والمنهجية» (3 أبواب + أدوات إضافية) و«مستواي» (أيقونة إعدادات بلا تبويبات)
//   4. جولات قصيرة من 5 أسئلة في صيّاد الفخاخ + إزالة المقامات الضخمة المرعبة

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { decouperMancheFakh, serieFakh, TAILLE_MANCHE_FAKH } from './fakh';

function lireCode(chemin: string): string {
  return readFileSync(new URL(`../../${chemin}`, import.meta.url), 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .split('\n')
    .filter((l) => !l.trimStart().startsWith('//'))
    .join('\n');
}

describe('V5 One-Road — القانون 1: رئيسية بضغطة واحدة بلا تمرير', () => {
  it('Principal.tsx يركز على حصّة اليوم وزرّين فقط دون خطة 30 يومًا أو إيقاع الأسبوع', () => {
    const src = lireCode('src/components/Principal.tsx');
    assert.ok(src.includes('home-btn-daily-session'), 'زر حصّة اليوم مفقود');
    assert.ok(src.includes('home-btn-survie-top'), 'زر عندي فرض غدًا مفقود');
    assert.ok(src.includes('home-btn-youtube'), 'زر كملت فيديو يوتيوب مفقود');
    assert.equal(src.includes('CartePlan30Jours'), false, 'خطة 30 يومًا ما زالت في الرئيسية');
    assert.equal(src.includes('rythmeSemaine'), false, 'إيقاع الأسبوع ما زال في الرئيسية');
    assert.equal(src.includes('واش راك دير درك؟'), false, 'شبكة 3 بطاقات ما زالت في الرئيسية');
  });
});

describe('V5 One-Road — القانون 2: إلغاء شاشات الإعداد (سؤال 1 مباشرة)', () => {
  it('ExamenReadiness يعرض بطاقة بداية مضغوطة بـ 3 شرائح نطاق ومبدّل وحدة وزر ابدأ الاختبار', () => {
    const src = lireCode('src/components/ExamenReadiness.tsx');
    assert.ok(src.includes('readiness-start-card'), 'بطاقة البداية المدمجة مفقودة في ExamenReadiness');
    assert.ok(src.includes('readiness-start-btn'), 'زر ابدأ الاختبار مفقود في ExamenReadiness');
    assert.ok(src.includes('readiness-unit-select'), 'مبدّل الوحدة السريع مفقود في ExamenReadiness');
  });

  it('ModeYoutubeCompanion يبدأ بجلسة نشطة مباشرة بلا شاشة اختيار مسبقة', () => {
    const src = lireCode('src/components/ModeYoutubeCompanion.tsx');
    assert.equal(src.includes('{!session &&'), false, 'شاشة الإعداد المسبقة ما زالت في ModeYoutubeCompanion');
    assert.ok(src.includes('yt-unit-select'), 'مبدّل الوحدة السريع مفقود في ModeYoutubeCompanion');
  });

  it('Fakh يبدأ مباشرة في jeu بلا شاشة choix', () => {
    const src = lireCode('src/components/Fakh.tsx');
    assert.ok(src.includes("useState<Phase>('jeu')"), 'Fakh لا يبدأ مباشرة في jeu');
    assert.equal(src.includes("phase === 'choix'"), false, 'شاشة choix ما زالت موجودة في Fakh');
    assert.ok(src.includes('fakh-unit-select'), 'مبدّل الوحدة السريع مفقود في Fakh');
  });
});

describe('V5 One-Road — القانون 3 و4: قاعدة 80/20 وجولات الـ 5 أسئلة', () => {
  it('Tadarobati يعرض 3 أبواب رئيسية + درج أدوات إضافية بلا تبويبات داخلية ولا أرقام ضخمة', () => {
    const src = lireCode('src/components/Tadarobati.tsx');
    assert.equal(src.includes('role="tablist"'), false, 'التبويبات الداخلية ما زالت في Tadarobati');
    assert.ok(src.includes('bac-3-flagships'), 'الأبواب الثلاثة مفقودة');
    assert.ok(src.includes('bac-extra-tools-drawer'), 'درج الأدوات الإضافية مفقود');
    assert.equal(src.includes('stats.drillsTotal'), false, 'عدّاد بنك الأسئلة الضخم ما زال ظاهرًا');
    assert.equal(src.includes('stats.ultimesTotal'), false, 'عدّاد التمارين القصوى الضخم ما زال ظاهرًا');
  });

  it('Ana يستبدل التبويبات بأيقونة الإعدادات ويضمّ وحده لوحة «وحدتي في الليسي»', () => {
    const anaSrc = lireCode('src/components/Ana.tsx');
    const principalSrc = lireCode('src/components/Principal.tsx');
    const masariSrc = lireCode('src/components/Masari.tsx');
    assert.equal(anaSrc.includes('role="tablist"'), false, 'شريط التبويبات ما زال في Ana');
    assert.ok(anaSrc.includes('btn-toggle-settings'), 'زر أيقونة الإعدادات مفقود');
    assert.ok(anaSrc.includes('mostaway-unit-panel'), 'لوحة وحدتي في الليسي مفقودة من مستواي');
    assert.ok(anaSrc.includes("hidden={volet !== 'reglages'}"), 'الإعدادات لم تبق مطوية بـ hidden');
    assert.equal(principalSrc.includes('home-unit-select'), false, 'مبدّل الوحدة ما زال في الرئيسية');
    assert.equal(masariSrc.includes('وحدتي في الليسي'), false, 'لوحة وحدتي في الليسي ما زالت في الوحدات');
  });

  it('decouperMancheFakh يقسم أي سلسلة إلى جولات محدودة من 5 أسئلة ويتدوّر بنظافة', () => {
    const pool = serieFakh('u1');
    assert.ok(pool.length >= 6, 'سلسلة u1 يجب أن تحتوي أكثر من 5 فخاخ لاختبار التدوير');
    const r0 = decouperMancheFakh(pool, 0);
    const r1 = decouperMancheFakh(pool, 1);
    assert.equal(r0.length, TAILLE_MANCHE_FAKH);
    assert.equal(r1.length, TAILLE_MANCHE_FAKH);
    assert.notDeepEqual(
      r0.map((p) => p.cle),
      r1.map((p) => p.cle),
      'الجولة الثانية يجب أن تدور إلى فخاخ جديدة',
    );
  });
});
