# Audit complet (lecture seule) — Écran « الدرس الكامل »

> Audit généré en **lecture seule** sur `src/` et `public/`. Aucun fichier applicatif ni asset n'a été modifié.

---

## Partie A — Cartographie des 5 blocs de « الدرس الكامل »

Chaîne de déclenchement :
- **Bouton déclencheur :** `مراجعة الدرس الكامل` / `الدرس الكامل` dans `src/components/masari/LessonCardModal.tsx` (lignes 213 & 238), `src/components/masari/UnitReelCard.tsx` (ligne 283), et `src/components/ProtocoleRunner.tsx` (lignes 426, 466, 472).
- **Branchement principal :** `src/App.tsx` ouvre `<LecteurLecon lessonId={...} />` (lignes 1316, 1512, 1870).

| Bloc affiché | Composant React | Source des données / assets | Nb de leçons couvertes | Poids total (Mo) | Doublon avec un autre écran ? |
| --- | --- | --- | --- | --- | --- |
| **1. En-tête + Objectifs + Problématique** | `LecteurLecon.tsx` | `src/data/lessonGoldSummaries.ts` (`getLessonGoldSummary`) | 58 leçons (toutes) | Inclus dans le chunk JS (`114.64 Ko`) | **Oui** — même source que l'étape `1. افهم الفكرة` dans `ProtocoleRunner.tsx` |
| **2. « المحتوى التفاعلي للدرس » (iframe)** | `LecteurLecon.tsx` (`<iframe>`) | `src/data/leconsPassives.ts` → `public/lecons/*.html` (25 fichiers HTML statiques) + `public/lecons/img/*.webp` (86 images) | 46 leçons mappées dans `LECONS_PASSIVES` | **2.10 Mo** HTML + **2.40 Mo** WebP = **4.50 Mo** | Non (texte intégral uniquement ici, mais redondant partiellement avec le résumé) |
| **3. « وثائق الدرس ومخطّطاته »** | `IllustrationsLecon.tsx` (+ `SchemaAnnote.tsx`) | `illustrationsLegacy.gen.ts` + `schemasSvt.ts` (WebP muets + SVG vectoriels) | Variable selon la leçon (86 WebP `public/lecons/img/`) | **2.40 Mo** WebP (chargés à la volée, `loading="lazy"`) | Partiel — aussi utilisé en Phase 5 de `ProtocoleRunner.tsx` |
| **4. Audio #1 « صوت المُرشد » (par unité)** | `AudioMourchidBloc.tsx` → `LecteurAudioMourchid.tsx` | `src/data/audioMourchid.ts` → `public/audio/mourchid/*.mp3` (10 capsules) | 10 capsules (couvrent `u1..u11` + méthodo) | **3.38 Mo** (`10` MP3) | **Oui** — doublon fonctionnel avec le lecteur #2 juste en dessous |
| **5. Audio #2 « الملخّص الصوتي للدرس » + « الملخّص الذهبي » + bouton « اسأل المستكشف »** | `LecteurAudioResume.tsx` + `LecteurLecon.tsx` + `BoutonMoustakchif.tsx` | `src/data/audioLecons.ts` → `public/audio/lecons/*.mp3` (55 MP3) + `lessonGoldSummaries.ts` + `moustakchifBridge.ts` | 55 MP3 / 58 résumés dorés | **11.18 Mo** (`55` MP3) | **Oui** — doublon direct avec `ProtocoleRunner.tsx` (`1. افهم الفكرة`) et avec le bloc audio #1 |

**Réponse sur la génération & le hors-ligne :**
- Les 25 fichiers HTML dans `public/lecons/` sont des **fichiers statiques autonomes**, chargés via `<iframe src="/lecons/...#chN" sandbox="allow-scripts allow-same-origin">`. Ils sont **100 % hors-ligne** (précache / cache SW).
- **Pourquoi deux lecteurs audio s'affichent l'un sous l'autre :** `LecteurLecon.tsx` rend `<AudioMourchidBloc uniteId={unite.id} compact />` (capsule de **l'unité**, ex. `1:55`) à la ligne 150, puis immédiatement en dessous, à l'intérieur du bloc `الملخّص الذهبي`, il rend `<LecteurAudioResume lessonId={lessonId} />` (résumé audio de **la leçon**, ex. `0:46`) à la ligne 159.
- **Ce que fait exactement `اسأل المستكشف عن هذا الدرس` (`BoutonMoustakchif.tsx`) :** appelle `demanderAuMoustakchif(question, origine, 'chat')` (`moustakchifBridge.ts`), qui pré-remplit et ouvre la vue locale `Mourchid` (onglet `chat`) **sans envoi réseau automatique**.

---

## Partie B — Audit qualité, UX & exactitude scientifique

### 1. Problèmes UX / performance relevés dans le code

| Problème | Preuve exacte (fichier / ligne) | Impact |
| --- | --- | --- |
| **Double barre de scroll (`iframe` imbriquée)** | `LecteurLecon.tsx:128` (`className="h-[72vh] w-full bg-bg"`) | Sur mobile `390×844`, l'élève doit scroller à la fois dans l'iframe (`72vh`) ET dans la page principale. |
| **Blocs sombres codés en dur dans les HTML** | Occurrences `#0xxxxx` / `#1xxxxx` : `phase16` = **72**, `lecon_transcription` = **66**, `phase3` = **97**, `phase9` = **70**, `phase11` = **109** | Risque de contraste cassé lors du basculement clair/sombre si `themeIframe.ts` ne surcharge pas chaque sélecteur. |
| **Double lecteur audio empilé** | `LecteurLecon.tsx:150` (`AudioMourchidBloc`) + `LecteurLecon.tsx:159` (`LecteurAudioResume`) | Confusion UX : deux lecteurs audio distincts avec des durées différentes l'un sous l'autre. |
| **Duplication du résumé doré** | `LecteurLecon.tsx:100-115` + `152-215` vs `ProtocoleRunner.tsx` (`getLessonGoldSummary` = `true`, `LecteurAudioResume` = `true`) | Même texte de résumé affiché dans deux écrans distincts. |
| **Mention répétée « في انتظار مراجعة أستاذ »** | `IllustrationsLecon.tsx:196` et `246-249` | Bruit visuel répété sous chaque schéma/illustration non validée. |
| **Anciens libellés « المستكشف » / « المُرشد »** | `LecteurLecon.tsx:150,219`, `LecteurAudioResume.tsx:27`, `BoutonMoustakchif.tsx:17`, `audioMourchid.ts:42..126` | Incohérence de wording avec le reste de l'app (Lots 1–3 sans mascotte). |

### 2. Audit scientifique & anti-triche (scan global des 25 HTML + 5 leçons inspectées)

#### Résultats du scan global (25 fichiers HTML sous `public/lecons/`)

| Indicateur | Valeur mesurée | Détail / fichiers concernés |
| --- | --- | --- |
| **Total QCM inline scannés** | **52** | Détectés via `class="options/q-options/..."` + `onclick="check...(..., true/false)"` |
| **Bonne réponse codée en position 0 (`أ`)** | **46 / 52 (88.5 %)** | Biais massif : l'élève peut deviner la réponse sans lire. |
| **Bonne réponse `>= 1.75×` plus longue que les distracteurs** | **44 / 52 (84.6 %)** | Biais anti-triche critique : la réponse la plus détaillée est presque toujours la bonne. |
| **`NADH` nu (sans `, H⁺`)** | **17 occurrences** | `phase13_chapitres_25_26.html` (**13**), `phase14_chapitres_27_28.html` (**3**), `phase15_chapitres_29_30.html` (**1**) |
| **`NADPH` nu (sans `, H⁺`)** | **0 occurrence** | Conforme sur ce point. |
| **`ربّما` / `ربما`** | **0 occurrence** | Conforme sur ce point. |
| **`هذا يدلّ على` / `هذا يدل على`** | **2 occurrences** | `phase1_chapitres_1_2.html` (**2**) — formule à éviter selon la rigueur ONEC. |

#### Échantillon de 5 leçons vérifiées (`u9`, `u1`, `u3`, `u5`, `u6`)

1. **`phase16_chapitres_31_32.html` (`u9` — تحديد الصفائح التكتونية) :**
   - **Causalité inversée sur la LVZ :**
     > « أ) الغلاف الصخري صلب وبارد، بينما الاستينوسفير لدن ومطاطي (Ductile) وأعلى حرارة **بسبب سرعة الموجات الزلزالية المنخفضة (منطقة LVZ)** »
     - **Erreur scientifique :** c'est l'inverse ! Les ondes sismiques ralentissent *parce que* l'asthénosphère est plus chaude et ductile (fusion partielle), et non l'asthénosphère qui est chaude/ductile *à cause de* la faible vitesse des ondes.
   - **Numérotation d'unité incohérente :** l'en-tête affiche `المجال الثالث: التكتونية العامة • الوحدة 1` au lieu de `الوحدة 9` (référentiel global `u1..u11` utilisé partout ailleurs dans l'application).
2. **`lecon_transcription.html` (`u1` — الاستنساخ) :**
   - En-tête : `المجال الأول: التخصص الوظيفي للبروتينات • الوحدة الأولى: تركيب البروتين` (cohérent).
   - 66 couleurs hex sombres codées en dur.
3. **`phase3_chapitres_5_6.html` (`u2/u3` — البنية والوظيفة / النشاط الإنزيمي) :**
   - Mélange deux unités dans le même fichier HTML (`الوحدة 2` et `الوحدة 3`), avec une mention technique interne visible (`الوحدة: D1-U2 — بنية البروتين ووظيفته — نص بتنسيق قرائي...`).
   - 97 couleurs hex sombres codées en dur.
4. **`phase9_chapitres_17_18.html` (`u5` — الاتصال العصبي) :**
   - En-tête : `المجال الأول • الوحدة 5` (cohérent).
   - 70 couleurs hex sombres codées en dur.
5. **`phase11_chapitres_21_22.html` (`u6` — التركيب الضوئي) :**
   - **Numérotation d'unité incohérente :** l'en-tête affiche `المجال الثاني • الوحدة 1` au lieu de `الوحدة 6`.
   - 109 couleurs hex sombres codées en dur.

### 3. Inventaire exact des assets lourds (`public/` et `dist/`)

| Catégorie | Dossier | Nb de fichiers | Poids total |
| --- | --- | --- | --- |
| **Audio leçons (résumés)** | `public/audio/lecons/` | 55 `.mp3` | **11.18 Mo** |
| **Audio المُرشد (capsules unités/méthodo)** | `public/audio/mourchid/` | 10 `.mp3` | **3.38 Mo** |
| **Total Audio MP3** | `public/audio/` | **65 `.mp3`** | **14.56 Mo** |
| **HTML interactifs (cours complets)** | `public/lecons/*.html` | 25 `.html` | **2.10 Mo** |
| **Illustrations de leçons** | `public/lecons/img/` | 86 `.webp` | **2.40 Mo** |
| **Cartes visuelles (Mindmap)** | `public/mindmap/` | 58 `.webp` | **1.68 Mo** |
| **Autres assets (`public/assets/`)** | `public/assets/` | 32 fichiers | **0.24 Mo** |
| **Total `dist/` (build prod)** | `dist/` | 65 MP3, 146 JS, 180 WebP, 27 HTML, 1 CSS | **25.96 Mo** |

---

## Partie C — Code source complet des composants & échantillons

### C.1. Déclencheur dans `src/components/masari/LessonCardModal.tsx` (extrait lignes 180–255)

```tsx
                    className="masari-btn-3d-emerald w-full rounded-2xl py-3 text-[14px] font-black"
                  >
                    {estJalon
                      ? 'ابدأ جسر الوحدة'
                      : enCours
                        ? 'تابع الدرس من حيث توقّفت'
                        : 'ابدأ الدرس الآن'}
                  </button>
                </div>
              )}

              {state === 'alive' && (
                <div className="space-y-3">
                  <p className="text-[13px] font-bold leading-relaxed text-[var(--studio-ink-muted)]">
                    أحسنت! هذه المحطة <strong className="text-[var(--studio-emerald)]">حيّة ومكتملة</strong>. هل أنت مستعد لترقيتها إلى{' '}
                    <strong className="text-[var(--studio-brass)]">التاج الذهبي للبكالوريا</strong> عبر سؤال تركيبي سريع؟
                  </p>
                  <div className="flex flex-col gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        sonClic();
                        setModeQuiz(true);
                      }}
                      className="masari-btn-3d-gold w-full rounded-2xl py-3 text-[14px] font-black"
                    >
                      تحدي الباك السريع 🏆 (تتويج ذهبي)
                    </button>
                    <button
                      type="button"
                      onClick={lancerActionPrincipale}
                      className="studio-btn-quiet min-h-11 w-full rounded-2xl px-4 py-2.5 text-[13px] font-extrabold"
                    >
                      {estJalon ? 'مراجعة جسر الوحدة' : 'مراجعة الدرس الكامل'}
                    </button>
                  </div>
                </div>
              )}

              {state === 'golden' && (
                <div className="space-y-3">
                  <div className="rounded-2xl border border-[var(--studio-brass-border)] bg-[var(--studio-brass-soft)] p-3.5 text-center">
                    <div className="text-2xl" aria-hidden="true">
                      👑
                    </div>
                    <p className="mt-1 text-[13.5px] font-black text-[var(--studio-brass)]">
                      تم إتقان محطة البكالوريا بالذهب!
                    </p>
                    <p className="mt-0.5 text-[12px] font-bold text-[var(--studio-ink-muted)]">
                      رصيدك في هذا المحور ثابت وجاهز لامتحان علوم الطبيعة والحياة.
                    </p>
                  </div>
                  <div className="flex flex-col gap-2">
                    <button
                      type="button"
                      onClick={lancerActionPrincipale}
                      className="studio-btn-quiet min-h-11 w-full rounded-2xl px-4 py-2.5 text-[13px] font-extrabold"
                    >
                      {estJalon ? 'فتح جسر الوحدة للمراجعة' : 'مراجعة الدرس الكامل'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        sonClic();
                        setModeQuiz(true);
                      }}
                      className="min-h-10 w-full rounded-xl text-[12px] font-bold text-[var(--studio-ink-muted)] hover:text-[var(--studio-ink)]"
                    >
                      إعادة اختبار سؤال الباك السريع
                    </button>
                  </div>
                </div>
              )}

              {!estJalon && (
                <div className="border-t border-[var(--studio-border)] pt-3">
```

### C.2. `src/components/LecteurLecon.tsx` (complet)

```tsx
// قارئ الدرس — طبقة قراءة فقط تُستعمل من المرحلة 5 وجسر الوحدة.
// يعرض محتوى الكتاب (HTML) + الملخّص الذهبي. لا أزرار تخطّي، لا تقييم.

import { getLessonGoldSummary } from '../data/lessonGoldSummaries';
import { termeGlossaire } from '../data/glossaire';
import { titreLecon, uniteDeLecon } from '../data/programme';
import { aContenuLecon, urlLecon } from '../data/leconsPassives';
import { nb } from '../utils/dates';
import { IcoRetour } from './Icones';
import IllustrationsLecon from './IllustrationsLecon';
import AudioMourchidBloc from './AudioMourchidBloc';
import LecteurAudioResume from './LecteurAudioResume';
import { prechaufferSchemasSvt } from '../utils/schemasSvtChargeur';
import { prechaufferAudioMourchid } from '../utils/audioMourchidChargeur';
import { prechaufferAudioLecons } from '../utils/audioLeconsChargeur';
import { useEffect, useRef, useState } from 'react';
import { synchroniserThemeIframe } from '../utils/themeIframe';
import { useOverlayBackGuard } from '../hooks/useOverlayBackGuard';
import BoutonMoustakchif from './BoutonMoustakchif';
import EscalierFinLecon from './masari/EscalierFinLecon';

interface Props {
  lessonId: string;
  onFermer: () => void;
  /** المفضّلة (P3.3) — اختياريّان كي يبقى القارئ صالحًا داخل الورشة */
  favori?: boolean;
  onBasculerFavori?: () => void;
  onLeconSuivante?: (nextLessonId: string) => void;
  onOuvrirSujetBacCible?: (sujetId: string, exoNum: 1 | 2 | 3) => void;
}

export default function LecteurLecon({ lessonId, onFermer, favori, onBasculerFavori, onLeconSuivante, onOuvrirSujetBacCible }: Props) {
  useOverlayBackGuard(true, onFermer);
  const lecon = getLessonGoldSummary(lessonId);
  const unite = uniteDeLecon(lessonId);
  const aContenu = aContenuLecon(lessonId);
  const [contenuIndisponible, setContenuIndisponible] = useState(false);
  const [motOuvert, setMotOuvert] = useState<string | null>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    prechaufferSchemasSvt();
    prechaufferAudioMourchid();
    prechaufferAudioLecons();
  }, []);

  useEffect(() => {
    const resynchroniser = () => {
      synchroniserThemeIframe(iframeRef.current?.contentDocument);
    };
    const obs = new MutationObserver(resynchroniser);
    obs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-taille', 'data-theme'],
    });
    return () => obs.disconnect();
  }, []);

  return (
    <div className="flex min-h-dvh flex-col bg-cream">
      <header className="sticky top-0 z-20 border-b border-line bg-paper px-4 pb-3 pt-4">
        <div className="mx-auto flex max-w-3xl items-center gap-3">
          <button
            onClick={onFermer}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cream text-mute transition-colors hover:bg-sage-soft"
            aria-label="رجوع"
          >
            <span className="block h-5 w-5">
              <IcoRetour />
            </span>
          </button>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[11px] text-mute">
              {unite ? `الوحدة ${nb(unite.numero)}: ${unite.titre}` : 'درس'}
            </p>
            <h1 className="truncate text-base font-bold">{titreLecon(lessonId)}</h1>
          </div>
          {onBasculerFavori && (
            <button
              type="button"
              onClick={onBasculerFavori}
              aria-pressed={favori}
              aria-label={favori ? 'إزالة من المفضّلة' : 'إضافة إلى المفضّلة'}
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-lg transition-colors ${
                favori ? 'bg-gold-soft text-forest-deep' : 'bg-cream text-mute hover:bg-sage-soft'
              }`}
            >
              {favori ? '★' : '☆'}
            </button>
          )}
          <span className="shrink-0 rounded-full bg-sage px-2.5 py-1 text-[11px] font-bold text-forest-deep">
            قراءة
          </span>
        </div>
      </header>

      <main className="flex-1 px-3 pb-12 pt-3">
        <div className="mx-auto max-w-3xl space-y-4">
          {lecon && (
            <div className="card p-4">
              {/* هدف الافتتاح + «الأساسي في 3 جمل» (P2.5) — من الملخّص الذهبي نفسه */}
              <p className="eyebrow">في نهاية هذا الدرس ستكون قادرًا على…</p>
              <ol className="mt-1.5 list-decimal space-y-1 pr-5 text-sm leading-relaxed">
                <li>أن تشرح: {lecon.mechanismAr[0]}</li>
                {lecon.mechanismAr.length > 1 && <li>أن تربط: {lecon.mechanismAr[lecon.mechanismAr.length - 1]}</li>}
                <li>أن تتجنّب: {lecon.commonErrorAr}</li>
              </ol>
              <p className="eyebrow mt-4">الإشكالية</p>
              <p className="mt-1.5 text-sm font-bold leading-relaxed">{lecon.missionAr}</p>
              {aContenu && (
                <p className="mt-3 text-[11px] leading-relaxed text-mute">
                  في الأسفل محتوى الكتاب المدرسي كاملًا — اقرأه من أوله إلى آخره قبل المتابعة.
                </p>
              )}
            </div>
          )}

          {aContenu && !contenuIndisponible ? (
            <div className="overflow-hidden rounded-2xl border border-line bg-paper shadow-sm">
              <div className="flex items-center justify-between border-b border-line bg-sage-soft px-4 py-2">
                <span className="text-[11px] font-bold text-forest">المحتوى التفاعلي للدرس</span>
                <span className="text-[10px] text-mute">مرجع القراءة</span>
              </div>
              <iframe
                ref={iframeRef}
                src={urlLecon(lessonId)}
                title={titreLecon(lessonId)}
                sandbox="allow-scripts allow-same-origin"
                className="h-[72vh] w-full bg-bg"
                loading="eager"
                onError={() => setContenuIndisponible(true)}
                onLoad={(e) => {
                  synchroniserThemeIframe(e.currentTarget.contentDocument);
                }}
              />
            </div>
          ) : (
            <div className="rounded-2xl border border-sage bg-sage-soft p-5 text-center">
              <p className="text-sm font-bold text-forest-deep">
                {aContenu ? 'المحتوى التفاعلي غير متاح مؤقتًا' : 'هذا الدرس متاح بصيغة الملخّص'}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-mute">
                الملخّص الذهبي في الأسفل هو مرجعك الكامل — يمكنك متابعة الجلسة دون فقدان الدرس.
              </p>
            </div>
          )}

          {/* Phase 3 — illustrations WebP (21 documents OK) chargées paresseusement. */}
          <IllustrationsLecon lessonId={lessonId} />

          {/* المرحلة 3 — كبسولة «صوت المُرشد» الموافقة للوحدة (تحميل كسول + نصّ كامل). */}
          {unite && <AudioMourchidBloc uniteId={unite.id} compact />}

          {lecon && (
            <div className="card p-4">
              <p className="eyebrow">الملخّص الذهبي</p>
              <h2 className="font-naskh mt-1 text-lg font-bold">{titreLecon(lessonId)}</h2>

              {/* المرحلة 3 / 5.3 — مشغّل الملخّص الصوتي للدرس في أعلى الملخّص الذهبي */}
              <div className="mt-3">
                <LecteurAudioResume lessonId={lessonId} />
              </div>

              <p className="mt-3 text-[11px] font-bold text-forest">الخطوات السببية</p>
              <div className="mt-2 space-y-2">
                {lecon.mechanismAr.map((etape, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-3 rounded-xl border border-line bg-cream/50 px-3 py-2.5"
                  >
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-forest text-[10px] font-bold text-paper">
                      {i + 1}
                    </span>
                    <span className="text-sm leading-relaxed">{etape}</span>
                  </div>
                ))}
              </div>

              <p className="mt-4 text-[11px] font-bold text-forest">الكلمات المفتاحية</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {lecon.vocabulary.map((v) => {
                  const t = termeGlossaire(v);
                  return (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setMotOuvert(motOuvert === v ? null : v)}
                      className={`chip text-xs font-bold ${t ? 'cursor-pointer hover:border-forest' : 'cursor-default'} ${motOuvert === v ? 'border-forest bg-sage-soft/60' : ''}`}
                      aria-expanded={motOuvert === v}
                    >
                      {v}
                    </button>
                  );
                })}
              </div>
              {motOuvert && termeGlossaire(motOuvert) && (
                <p className="mt-2 rounded-xl bg-paper px-3 py-2 text-xs">
                  <span className="font-bold">{motOuvert}</span>
                  <span className="text-mute"> ← بالفرنسية: </span>
                  <span dir="ltr" className="font-bold text-forest-deep">{termeGlossaire(motOuvert)!.fr}</span>
                </p>
              )}

              {lecon.evidenceAr && (
                <>
                  <p className="mt-4 text-[11px] font-bold text-forest">الدليل الوثائقي</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{lecon.evidenceAr}</p>
                </>
              )}

              {lecon.commonErrorAr && (
                <div className="mt-4 rounded-2xl border border-clay-soft bg-clay-soft/50 p-3.5">
                  <p className="text-[11px] font-bold text-clay">الخطأ النووي الشائع</p>
                  <p className="mt-1.5 text-sm leading-relaxed">{lecon.commonErrorAr}</p>
                </div>
              )}

              <div className="mt-4 border-t border-line pt-3">
                <BoutonMoustakchif
                  question={`اشرح لي درس ${titreLecon(lessonId)}`}
                  origine={lessonId}
                  libelle="اسأل المستكشف عن هذا الدرس"
                  className="w-full"
                />
              </div>
            </div>
          )}

          <EscalierFinLecon
            lessonId={lessonId}
            onLeconSuivante={onLeconSuivante}
            onOuvrirSujetBacCible={onOuvrirSujetBacCible}
          />
        </div>
      </main>
    </div>
  );
}
```

### C.3. `src/components/IllustrationsLecon.tsx` (complet)

```tsx
// Phase 2/3/4 — affichage des illustrations et schémas du programme dans le lecteur de
// leçon et dans la Phase 5 (« الدليل الوثائقي ») du ProtocoleRunner.
//
// Deux familles de visuels, une seule règle : l'image ne porte JAMAIS de texte généré.
//  - `webp_legacy` / `webp_annote` : image muette du manuel, légendes arabes rendues ici.
//  - `svg_vectoriel` : courbes et schémas géométriques exacts, dessinés à partir de données
//    (aucune hallucination possible : valeurs, unités et formules sont écrites à la main).
//
// Les fichiers ne sont pas précachés : `loading="lazy"` + cache à la volée du Service
// Worker à la première ouverture. L'URL passe toujours par `urlIllustration`, ce qui
// permet de basculer sur Cloudflare R2 sans toucher à ce composant.
//
// Le zoom plein écran est volontairement minimal : un bouton, la touche Échap, le focus
// rendu au déclencheur à la fermeture, et la légende arabe toujours visible sous l'image.

import { Fragment, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  aDesAnnotations,
  typeVisuelDe,
  type IllustrationLecon,
} from '../data/illustrationsTypes';
import { analyserLegendeAr, type NoeudLegende } from '../utils/illustrations';
import {
  chargerIllustrationsLegacy,
  chargerSchemasSvt,
  lireIllustrationsLegacyCache,
  lireSchemasSvtCache,
} from '../utils/schemasSvtChargeur';
import { SchemaAnnoteBloc, VisuelAnnote } from './SchemaAnnote';

export const MESSAGE_HORS_LIGNE_SCHEMAS =
  'تعذّر تحميل المخطّط دون اتصال — افتح الدرس مرّة واحدة بالإنترنت لحفظه';

function rendreNoeudsLegende(noeuds: NoeudLegende[], prefixe = 'l'): ReactNode[] {
  return noeuds.map((n, i) => {
    const cle = `${prefixe}-${i}`;
    if (n.type === 'texte') return <Fragment key={cle}>{n.texte}</Fragment>;
    if (n.type === 'br') return <br key={cle} />;
    if (n.type === 'strong') return <strong key={cle}>{rendreNoeudsLegende(n.enfants, cle)}</strong>;
    if (n.type === 'em') return <em key={cle}>{rendreNoeudsLegende(n.enfants, cle)}</em>;
    return <span key={cle}>{rendreNoeudsLegende(n.enfants, cle)}</span>;
  });
}

interface Props {
  lessonId: string;
  /** Phase 5 du ProtocoleRunner : déjà dans une carte, on évite une carte imbriquée. */
  compacte?: boolean;
}

export default function IllustrationsLecon({ lessonId, compacte = false }: Props) {
  // Les schémas créés et les WebP documentaires sont chargés à la demande et mis en cache
  // au niveau module : ils ne pèsent pas sur la coquille de démarrage et ne clignotent plus.
  const [legacy, setLegacy] = useState<IllustrationLecon[]>(() => lireIllustrationsLegacyCache() ?? []);
  const [schemas, setSchemas] = useState<IllustrationLecon[]>(() => lireSchemasSvtCache() ?? []);
  const [etat, setEtat] = useState<'chargement' | 'pret' | 'erreur'>(() =>
    lireSchemasSvtCache() !== null ? 'pret' : 'chargement',
  );

  useEffect(() => {
    const legacyEnCache = lireIllustrationsLegacyCache();
    let vivant = true;
    if (legacyEnCache !== null) {
      setLegacy(legacyEnCache);
    } else {
      chargerIllustrationsLegacy()
        .then((liste) => {
          if (vivant) setLegacy(liste);
        })
        .catch(() => {
          // Ne bloque jamais l'affichage des schémas déjà résolus.
        });
    }

    const dejaEnCache = lireSchemasSvtCache();
    if (dejaEnCache !== null) {
      setSchemas(dejaEnCache);
      setEtat('pret');
      return () => {
        vivant = false;
      };
    }
    chargerSchemasSvt()
      .then((liste) => {
        if (vivant) {
          setSchemas(liste);
          setEtat('pret');
        }
      })
      .catch(() => {
        // Un échec réseau hors ligne ne bloque jamais la leçon ; on informe sobrement l'élève.
        if (vivant) setEtat('erreur');
      });
    return () => {
      vivant = false;
    };
  }, []);

  const illustrations = useMemo(
    () =>
      [...legacy, ...schemas]
        .filter((i) => i.lessonId === lessonId)
        .sort(
          (a, b) =>
            (a.docNum ?? '').localeCompare(b.docNum ?? '') || a.fichier.localeCompare(b.fichier),
        ),
    [legacy, schemas, lessonId],
  );
  const [zoom, setZoom] = useState<IllustrationLecon | null>(null);
  const boutonFermer = useRef<HTMLButtonElement>(null);
  const declencheur = useRef<HTMLButtonElement | null>(null);
  const dialogue = useRef<HTMLDivElement>(null);

  const fermer = useCallback(() => setZoom(null), []);

  useEffect(() => {
    if (!zoom) return;
    const overflowAvant = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    boutonFermer.current?.focus();

    // Piège de focus : Tab boucle sur les éléments focusables de la lightbox (fermeture,
    // bouton d'auto-test), sans jamais sortir vers la page en arrière-plan.
    const auClavier = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        fermer();
        return;
      }
      if (e.key !== 'Tab') return;
      const focusables = dialogue.current?.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
      );
      if (!focusables || focusables.length === 0) return;
      const premier = focusables[0];
      const dernier = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === premier) {
        e.preventDefault();
        dernier.focus();
      } else if (!e.shiftKey && document.activeElement === dernier) {
        e.preventDefault();
        premier.focus();
      }
    };
    document.addEventListener('keydown', auClavier);
    return () => {
      document.removeEventListener('keydown', auClavier);
      document.body.style.overflow = overflowAvant;
      declencheur.current?.focus();
    };
  }, [zoom, fermer]);

  if (illustrations.length === 0) {
    if (etat === 'chargement') {
      return (
        <section
          dir="rtl"
          aria-label="وثائق الدرس"
          aria-busy="true"
          className={compacte ? 'rounded-2xl border border-line p-3' : 'card p-4'}
        >
          <p className="eyebrow">وثائق الدرس ومخططاته</p>
          <p role="status" className="mt-2 text-xs text-mute">
            جارٍ تحميل المخطّطات…
          </p>
        </section>
      );
    }
    if (etat === 'erreur') {
      return (
        <section
          dir="rtl"
          aria-label="وثائق الدرس"
          className={compacte ? 'rounded-2xl border border-line p-3' : 'card p-4'}
        >
          <p className="eyebrow">وثائق الدرس ومخططاته</p>
          <p role="status" className="mt-2 text-xs leading-relaxed text-mute">
            {MESSAGE_HORS_LIGNE_SCHEMAS}
          </p>
        </section>
      );
    }
    return null;
  }

  const legende = (illustration: IllustrationLecon) =>
    rendreNoeudsLegende(analyserLegendeAr(illustration.legendeAr ?? illustration.titreAr));
  const contientSchemaCree = illustrations.some((i) => typeVisuelDe(i) !== 'webp_legacy');

  return (
    <section
      dir="rtl"
      aria-label="وثائق الدرس"
      className={compacte ? 'rounded-2xl border border-line p-3' : 'card p-4'}
    >
      <p className="eyebrow">وثائق الدرس ومخططاته</p>
      <p className="mt-1 text-[11px] leading-relaxed text-mute">
        صور محوّلة إلى WebP، محمّلة عند الحاجة فقط — اضغط على الصورة لتكبيرها (Esc للإغلاق) — في انتظار مراجعة أستاذ.
      </p>
      {contientSchemaCree && (
        <p className="mt-1 text-[11px] leading-relaxed text-mute">
          المخططات المُعادة الرسم: كل الأرقام والوحدات والعناوين مكتوبة داخل التطبيق باتجاه عربي سليم، ولا يوجد أي نص مولّد داخل الصورة.
        </p>
      )}
      {etat === 'erreur' && (
        <p role="status" className="mt-2 rounded-xl border border-line bg-cream/60 px-3 py-2 text-xs leading-relaxed text-mute">
          {MESSAGE_HORS_LIGNE_SCHEMAS}
        </p>
      )}

      <div className="mt-3 space-y-4">
        {illustrations.map((illustration) => (
          <figure
            key={illustration.id}
            dir="rtl"
            className="overflow-hidden rounded-2xl border border-line bg-paper"
          >
            {/* Fond neutre clair : les schémas ont des traits noirs, même en thème sombre.
                Un visuel annoté n'est PAS enveloppé dans un bouton : ses pastilles sont
                cliquables (HTML valide + navigation clavier naturelle). Le zoom a son
                propre bouton. */}
            {aDesAnnotations(illustration) ? (
              <div className="fond-schema-clair block w-full border-0 p-0">
                <SchemaAnnoteBloc illustration={illustration} compacte={compacte} />
              </div>
            ) : (
              <button
                type="button"
                onClick={(e) => {
                  declencheur.current = e.currentTarget;
                  setZoom(illustration);
                }}
                aria-label={`تكبير الوثيقة: ${illustration.titreAr}`}
                className="fond-schema-clair block w-full cursor-zoom-in border-0 p-0"
              >
                <VisuelAnnote illustration={illustration} />
              </button>
            )}
            <figcaption className="border-t border-line px-3 py-2 text-[12px] leading-relaxed text-ink-soft">
              <p>{legende(illustration)}</p>
              <div className="mt-1 flex justify-start">
                <button
                  type="button"
                  onClick={(e) => {
                    declencheur.current = e.currentTarget;
                    setZoom(illustration);
                  }}
                  aria-label={`تكبير الصورة: ${illustration.titreAr}`}
                  className="rounded-lg border border-line bg-paper px-2.5 py-1 text-[11px] font-bold text-forest hover:bg-sage-soft"
                >
                  تكبير الصورة
                </button>
              </div>
            </figcaption>
            {illustration.statut === 'a_valider_enseignant' && (
              <p className="border-t border-line bg-sage-soft px-3 py-1.5 text-[10px] font-bold text-forest">
                في انتظار مراجعة أستاذ · لم يُعتمد بعد
              </p>
            )}
          </figure>
        ))}
      </div>

      {zoom && (
        <div
          ref={dialogue}
          role="dialog"
          aria-modal="true"
          aria-label={`عرض مكبّر: ${zoom.titreAr}`}
          aria-describedby="legende-illustration-zoom"
          dir="rtl"
          className="fixed inset-0 z-50 flex flex-col items-center justify-start gap-2.5 bg-black/85 p-3 sm:p-5"
          onClick={(e) => {
            if (e.target === e.currentTarget) fermer();
          }}
        >
          <div className="flex w-full max-w-5xl shrink-0 items-center justify-between gap-3 rounded-2xl bg-paper px-3.5 py-2.5 text-ink shadow-lg">
            <p className="truncate text-sm font-extrabold">{zoom.titreAr}</p>
            <button
              ref={boutonFermer}
              type="button"
              onClick={fermer}
              aria-label="إغلاق التكبير"
              className="shrink-0 rounded-xl border border-line bg-bg px-3 py-1.5 text-xs font-extrabold text-ink hover:border-forest"
            >
              ✕ إغلاق (Esc)
            </button>
          </div>

          <div
            className="fond-schema-clair min-h-0 w-full max-w-5xl flex-1 overflow-y-auto rounded-2xl p-3 sm:p-5 shadow-2xl"
          >
            {aDesAnnotations(zoom) ? (
              <SchemaAnnoteBloc illustration={zoom} compacte={compacte} variante="zoom" />
            ) : (
              <div className="flex justify-center">
                <VisuelAnnote illustration={zoom} variante="zoom" />
              </div>
            )}
            <div
              id="legende-illustration-zoom"
              dir="rtl"
              className="mt-4 border-t border-line pt-3 text-center text-sm leading-relaxed"
            >
              <p>{legende(zoom)}</p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
```

### C.4. `src/components/AudioMourchidBloc.tsx` (complet)

```tsx
// المرحلة 3 — غلاف كسول يعرض كبسولة أو كبسولات «صوت المُرشد» دون إدخال السجلّ في حزمة البدء.

import { useEffect, useState } from 'react';
import type { PisteAudioMourchid } from '../data/audioMourchid';
import { chargerAudioMourchid, lireAudioMourchidCache } from '../utils/audioMourchidChargeur';
import LecteurAudioMourchid from './LecteurAudioMourchid';

interface Props {
  /** عرض كبسولة الوحدة الموافقة (u1..u11) */
  uniteId?: string;
  /** عرض كبسولات المنهجية الموافقة لفرع في المُرشد */
  brancheMourchid?: string;
  /** عرض كل كبسولات المنهجية الثلاث (شاشة المُرشد الرئيسية) */
  modeMethodo?: boolean;
  compact?: boolean;
  baseUrl?: string;
}

function filtrer(
  pistes: PisteAudioMourchid[],
  props: Pick<Props, 'uniteId' | 'brancheMourchid' | 'modeMethodo'>,
): PisteAudioMourchid[] {
  if (props.uniteId) {
    return pistes.filter((p) => p.unites.includes(props.uniteId!));
  }
  if (props.brancheMourchid) {
    return pistes.filter((p) => Boolean(p.branchesMourchid?.includes(props.brancheMourchid!)));
  }
  if (props.modeMethodo) {
    return pistes.filter((p) => p.categorie === 'methodo');
  }
  return [];
}

export default function AudioMourchidBloc({
  uniteId,
  brancheMourchid,
  modeMethodo,
  compact = false,
  baseUrl,
}: Props) {
  const [pistes, setPistes] = useState<PisteAudioMourchid[] | null>(() => lireAudioMourchidCache());

  useEffect(() => {
    if (pistes) return;
    let actif = true;
    void chargerAudioMourchid()
      .then((liste) => {
        if (actif) setPistes(liste);
      })
      .catch(() => {
        /* دون اتصال وقبل التنزيل: نُخفي الكتلة بهدوء دون كسر الشاشة */
      });
    return () => {
      actif = false;
    };
  }, [pistes]);

  if (!pistes) return null;
  const visibles = filtrer(pistes, { uniteId, brancheMourchid, modeMethodo });
  if (visibles.length === 0) return null;

  return (
    <div className="space-y-3">
      {visibles.map((piste) => (
        <LecteurAudioMourchid key={piste.id} piste={piste} compact={compact} baseUrl={baseUrl} />
      ))}
    </div>
  );
}
```

### C.5. `src/components/LecteurAudioMourchid.tsx` (complet)

```tsx
// المرحلة 3 — مشغّل «صوت المُرشد» (RTL، خفيف، موحّد مع مشغّل ملخّصات الدروس، مع النصّ الكامل للإتاحة والعمل دون اتصال).
//
// - لا يحمّل أيّ أوكتي صوتي قبل النقر (`preload="none"`).
// - قفل صوتي وحيد عبر التطبيق (تشغيل كبسولة يوقف أيّ مقطع آخر تلقائيًا).
// - عناصر تحكّم موحّدة: تشغيل/إيقاف، شريط تقدّم، رجوع −10 ث، وسرعة 1× / 1.25× / 1.5×.
// - كشف استباقي لحالة الاتصال والذاكرة المخبّأة (`caches.match`)، مع فتح النصّ الكامل تلقائيًا دون اتصال.

import { useEffect, useRef, useState } from 'react';
import type { PisteAudioMourchid } from '../data/audioMourchid';
import {
  MESSAGE_AUDIO_HORS_LIGNE,
  MESSAGE_AUDIO_R2_EN_ATTENTE,
  VITESSES_AUDIO,
  activerLecteurAudio,
  formatDureeAudio,
  libererLecteurAudio,
  urlAudioMourchid,
} from '../utils/audioUrl';
import { arreterVoixArabe, lireVoixArabe, paroleDisponible } from '../utils/paroleAr';
import { useAudioGlobalOptional } from '../context/AudioGlobalContext';

interface Props {
  piste: PisteAudioMourchid;
  /** عرض مضغوط داخل قارئ الدرس أو جسر الوحدة */
  compact?: boolean;
  /** تجاوز اختياري لرابط البثّ (للاختبارات أو المعاينة) */
  baseUrl?: string;
  /** تجاوز اختياري لحالة الشبكة في الاختبارات الوحدوية */
  horsLigneForce?: boolean;
}

function IcoLecture() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
      <path d="M8 5.5v13l11-6.5-11-6.5Z" />
    </svg>
  );
}

function IcoPause() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
      <rect x="6" y="5" width="4" height="14" rx="1" />
      <rect x="14" y="5" width="4" height="14" rx="1" />
    </svg>
  );
}

function IcoRecul10() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-3.5 w-3.5 shrink-0" aria-hidden="true">
      <path
        d="M12 5a7 7 0 1 1-6.3 4M7 5H4v3"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function LecteurAudioMourchid({
  piste,
  compact = false,
  baseUrl,
  horsLigneForce,
}: Props) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [enLecture, setEnLecture] = useState(false);
  const arreterRef = useRef<() => void>(() => {
    const el = audioRef.current;
    if (el && typeof el.pause === 'function') {
      el.pause();
    }
    setEnLecture(false);
  });
  const [position, setPosition] = useState(0);
  const [duree, setDuree] = useState(piste.dureeSecondes);
  const [indexVitesse, setIndexVitesse] = useState<number>(0);
  const [enLigne, setEnLigne] = useState<boolean>(() =>
    horsLigneForce !== undefined
      ? !horsLigneForce
      : typeof navigator === 'undefined'
        ? true
        : navigator.onLine !== false,
  );
  const [enCache, setEnCache] = useState(false);
  const [erreurReseau, setErreurReseau] = useState(false);
  const [texteOuvertManuel, setTexteOuvertManuel] = useState<boolean | null>(null);
  const [enLectureVoix, setEnLectureVoix] = useState(false);

  const audioGlobal = useAudioGlobalOptional();
  const url = urlAudioMourchid(piste.fichier, baseUrl);
  const estPisteGlobale = Boolean(audioGlobal && audioGlobal.piste?.id === piste.id);
  const vitesse = estPisteGlobale && audioGlobal ? audioGlobal.vitesse : VITESSES_AUDIO[indexVitesse];

  useEffect(() => {
    if (horsLigneForce !== undefined) {
      setEnLigne(!horsLigneForce);
      return;
    }
    if (typeof window === 'undefined') return;
    const surEnLigne = () => {
      setEnLigne(true);
      setErreurReseau(false);
    };
    const surHorsLigne = () => setEnLigne(false);
    window.addEventListener('online', surEnLigne);
    window.addEventListener('offline', surHorsLigne);
    return () => {
      window.removeEventListener('online', surEnLigne);
      window.removeEventListener('offline', surHorsLigne);
    };
  }, [horsLigneForce]);

  useEffect(() => {
    const el = audioRef.current;
    if (el && !el.paused && typeof el.pause === 'function') {
      el.pause();
    }
    libererLecteurAudio(arreterRef.current);
    setEnLecture(false);
    setPosition(0);
    setDuree(piste.dureeSecondes);
    setErreurReseau(false);
    setEnCache(false);
    setTexteOuvertManuel(null);
    let actif = true;
    if (url && typeof caches !== 'undefined') {
      void caches
        .match(url)
        .then((hit) => {
          if (actif && hit) setEnCache(true);
        })
        .catch(() => {
          /* caches غير متاحة أو محظورة */
        });
    }
    return () => {
      actif = false;
      const cible = el ?? audioRef.current;
      if (cible && !cible.paused && typeof cible.pause === 'function') {
        cible.pause();
      }
      arreterVoixArabe();
      setEnLectureVoix(false);
      libererLecteurAudio(arreterRef.current);
    };
  }, [piste.id, piste.dureeSecondes, url]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = vitesse;
    }
  }, [vitesse]);

  useEffect(() => {
    if (!enLigne && !enCache && enLecture) {
      if (audioRef.current && typeof audioRef.current.pause === 'function') {
        audioRef.current.pause();
      }
      libererLecteurAudio(arreterRef.current);
      setEnLecture(false);
    }
  }, [enLigne, enCache, enLecture]);

  const horsLigneSansCache = Boolean(url) && !enLigne && !enCache;
  const indisponible = !url || horsLigneSansCache || erreurReseau;
  const positionAffichee = estPisteGlobale && audioGlobal ? audioGlobal.position : position;
  const dureeAffichee = estPisteGlobale && audioGlobal && audioGlobal.duree > 0 ? audioGlobal.duree : duree;
  const enLectureAffichee =
    estPisteGlobale && audioGlobal ? audioGlobal.enLecture || audioGlobal.enLectureVoix : enLecture;
  const dureeTotale = Math.max(1, Math.round(dureeAffichee || piste.dureeSecondes));
  const texteOuvert = texteOuvertManuel ?? (horsLigneSansCache || erreurReseau);

  function basculerLecture() {
    if (indisponible || !url) return;
    if (audioGlobal) {
      setErreurReseau(false);
      if (estPisteGlobale) {
        audioGlobal.basculerLecture();
      } else {
        audioGlobal.chargerEtLire({
          id: piste.id,
          url,
          titreAr: piste.titreAr,
          sousTitreAr: piste.sousTitreAr,
          dureeEstimee: piste.dureeSecondes,
          texteFallbackAr: piste.texteAr,
        });
      }
      return;
    }
    const el = audioRef.current;
    if (!el) return;
    setErreurReseau(false);
    if (enLecture) {
      el.pause();
      libererLecteurAudio(arreterRef.current);
      setEnLecture(false);
      return;
    }
    try {
      activerLecteurAudio(arreterRef.current);
      el.playbackRate = vitesse;
      const promesse = el.play();
      if (promesse && typeof promesse.then === 'function') {
        void promesse
          .then(() => setEnLecture(true))
          .catch(() => {
            libererLecteurAudio(arreterRef.current);
            setEnLecture(false);
            setErreurReseau(true);
          });
      } else {
        setEnLecture(true);
      }
    } catch {
      libererLecteurAudio(arreterRef.current);
      setEnLecture(false);
      setErreurReseau(true);
    }
  }

  function reculer10Secondes() {
    if (estPisteGlobale && audioGlobal) {
      audioGlobal.reculer10();
      return;
    }
    const cible = Math.max(0, position - 10);
    setPosition(cible);
    if (audioRef.current) {
      audioRef.current.currentTime = cible;
    }
  }

  function deplacerCurseur(valeur: number) {
    if (estPisteGlobale && audioGlobal) {
      audioGlobal.deplacer(valeur);
      return;
    }
    setPosition(valeur);
    if (audioRef.current) {
      audioRef.current.currentTime = valeur;
    }
  }

  function changerVitesse() {
    if (estPisteGlobale && audioGlobal) {
      audioGlobal.cyclerVitesse();
      return;
    }
    setIndexVitesse((i) => (i + 1) % VITESSES_AUDIO.length);
  }

  return (
    <section
      className={`rounded-2xl border border-sage bg-paper ${compact ? 'p-3.5' : 'p-4'} shadow-sm`}
      aria-label={`المُلخّص الصوتي: ${piste.titreAr}`}
    >
      <div className="flex items-start gap-3">
        <span
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sage-soft text-forest transition-shadow ${
            enLectureAffichee || enLectureVoix ? 'ring-2 ring-forest/70' : ''
          }`}
          data-etat-lecture={enLectureAffichee || enLectureVoix ? 'actif' : 'repos'}
          aria-hidden="true"
        >
          <span
            className="studio-audio-wave"
            data-playing={enLectureAffichee || enLectureVoix ? 'true' : 'false'}
          >
            <span />
            <span />
            <span />
          </span>
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold text-forest">المُلخّص الصوتي</span>
            <span className="rounded-full bg-cream px-2 py-0.5 text-[10px] font-bold tabular-nums text-mute" dir="ltr">
              {formatDureeAudio(dureeAffichee)}
            </span>
            {!piste.reviewed && (
              <span className="rounded-full bg-gold-soft px-2 py-0.5 text-[10px] font-bold text-forest-deep">
                قيد المراجعة التربوية
              </span>
            )}
          </div>
          <h3 className="mt-1 text-sm font-bold leading-snug text-ink">{piste.titreAr}</h3>
          {!compact && <p className="mt-0.5 text-xs leading-relaxed text-mute">{piste.sousTitreAr}</p>}
        </div>
      </div>

      {url ? (
        <div
          dir="ltr"
          data-testid="audio-transport-bar"
          className="mt-3 space-y-2 rounded-xl border border-line bg-cream/70 px-3 py-2.5"
        >
          <audio
            ref={audioRef}
            src={url}
            preload="none"
            onPlay={() => {
              activerLecteurAudio(arreterRef.current);
              setEnLecture(true);
            }}
            onPause={() => {
              libererLecteurAudio(arreterRef.current);
              setEnLecture(false);
            }}
            onTimeUpdate={(e) => setPosition(e.currentTarget.currentTime)}
            onLoadedMetadata={(e) => {
              e.currentTarget.playbackRate = vitesse;
              if (Number.isFinite(e.currentTarget.duration) && e.currentTarget.duration > 0) {
                setDuree(e.currentTarget.duration);
              }
            }}
            onEnded={() => {
              libererLecteurAudio(arreterRef.current);
              setEnLecture(false);
            }}
            onError={() => {
              libererLecteurAudio(arreterRef.current);
              setEnLecture(false);
              setErreurReseau(true);
            }}
          />

          {/* الصف 1: شريط التقدّم والوقت بوضوح تام دون تداخل */}
          <div className="flex items-center gap-2.5">
            <span className="w-10 shrink-0 text-start text-[11px] font-bold tabular-nums text-mute">
              {formatDureeAudio(positionAffichee)}
            </span>
            <input
              type="range"
              min={0}
              max={dureeTotale}
              step={1}
              value={Math.min(Math.round(positionAffichee), dureeTotale)}
              disabled={indisponible}
              onChange={(e) => deplacerCurseur(Number(e.target.value))}
              aria-label="تقدّم التسجيل الصوتي"
              aria-valuetext={`${formatDureeAudio(positionAffichee)} من ${formatDureeAudio(dureeTotale)}`}
              className="h-1.5 min-w-0 flex-1 cursor-pointer accent-forest disabled:cursor-not-allowed disabled:opacity-50"
            />
            <span className="w-10 shrink-0 text-end text-[11px] font-bold tabular-nums text-mute">
              {formatDureeAudio(dureeTotale)}
            </span>
          </div>

          {/* الصف 2: أزرار التحكّم متوسّطة ومريحة للمس */}
          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={reculer10Secondes}
              disabled={indisponible}
              aria-label="رجوع عشر ثوانٍ"
              className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-line bg-paper px-2.5 py-1 text-[11px] font-bold text-ink-soft hover:border-forest disabled:cursor-not-allowed disabled:opacity-50"
            >
              <IcoRecul10 />
              <span>−10s</span>
            </button>

            <button
              type="button"
              onClick={basculerLecture}
              disabled={indisponible}
              aria-label={enLectureAffichee ? 'إيقاف مؤقّت للملخّص الصوتي' : 'تشغيل المُلخّص الصوتي'}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-forest text-paper shadow-sm transition-colors hover:bg-forest-deep disabled:cursor-not-allowed disabled:bg-cream disabled:text-mute"
            >
              {enLectureAffichee ? <IcoPause /> : <IcoLecture />}
            </button>

            <button
              type="button"
              onClick={changerVitesse}
              disabled={indisponible}
              aria-label={`سرعة التشغيل الحالية ${vitesse}`}
              className="min-h-[34px] min-w-[44px] rounded-lg border border-line bg-paper px-2.5 py-1 text-[11px] font-bold text-forest hover:border-forest disabled:cursor-not-allowed disabled:opacity-50"
            >
              {vitesse}×
            </button>
          </div>
        </div>
      ) : (
        <p className="mt-2.5 rounded-xl border border-line bg-cream/60 px-3 py-2 text-xs leading-relaxed text-mute">
          {MESSAGE_AUDIO_R2_EN_ATTENTE}
        </p>
      )}

      {(erreurReseau || horsLigneSansCache) && (
        <p role="status" className="mt-2 rounded-xl border border-gold/40 bg-gold-soft/50 px-3 py-2 text-xs leading-relaxed text-forest-deep">
          {MESSAGE_AUDIO_HORS_LIGNE}
        </p>
      )}

      <div className="mt-2.5 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => setTexteOuvertManuel(!texteOuvert)}
          aria-expanded={texteOuvert}
          className="text-xs font-bold text-forest hover:underline"
        >
          {texteOuvert ? 'إخفاء النصّ الكامل للملخّص' : 'اقرأ النصّ الكامل للملخّص'}
        </button>
        {indisponible && paroleDisponible() && (
          <button
            type="button"
            onClick={() => {
              if (enLectureVoix) {
                arreterVoixArabe();
                setEnLectureVoix(false);
                return;
              }
              lireVoixArabe(piste.texteAr, {
                vitesse,
                onDebut: () => setEnLectureVoix(true),
                onFin: () => setEnLectureVoix(false),
              });
            }}
            className="rounded-lg border border-forest/40 bg-sage-soft px-2.5 py-1 text-[11px] font-extrabold text-forest-deep hover:bg-sage"
          >
            {enLectureVoix ? 'إيقاف القراءة الصوتية' : 'استمع بالقراءة الفورية'}
          </button>
        )}
      </div>
      {texteOuvert && (
        <p className="mt-2 rounded-xl border border-line bg-cream/50 p-3 text-sm leading-relaxed text-ink">
          {piste.texteAr}
        </p>
      )}
    </section>
  );
}
```

### C.6. `src/components/LecteurAudioResume.tsx` (complet)

```tsx
// المرحلة 3 / 5.3 — مشغّل خفيف للملخّص الصوتي للدرس بصوت المُرشد (RTL، قابل للوصول، بلا إيموجي).
//
// - صورة المُرشد مع حركة خفيفة أثناء التشغيل (تُعطّل تلقائيًا مع prefers-reduced-motion).
// - زرّ تشغيل/إيقاف («استمع للملخّص بصوت المرشد»)، شريط تقدّم تفاعلي + مدّة، رجوع −10 ث،
//   وزرّ سرعة دوري: 1× / 1.25× / 1.5×.
// - شارة وضع هادئة: «ملخّص صوتي — قيد مراجعة الأستاذ».
// - دون اتصال (إن لم تكن القطعة مخبّأة بعد) أو قبل ضبط R2: حالة معطّلة هادئة
//   «يتطلّب اتصالًا للاستماع أوّل مرّة» دون أيّ خطأ في وحدة التحكّم.

import { useEffect, useRef, useState } from 'react';
import type { PisteAudioLecon } from '../data/audioLecons';
import {
  chargerAudioLecons,
  lireAudioLeconsCache,
} from '../utils/audioLeconsChargeur';
import {
  MESSAGE_AUDIO_RESUME_HORS_LIGNE,
  VITESSES_AUDIO,
  activerLecteurAudio,
  formatDureeAudio,
  libererLecteurAudio,
  urlAudioLecon,
} from '../utils/audioUrl';
import { arreterVoixArabe, lireVoixArabe, paroleDisponible } from '../utils/paroleAr';
import { useAudioGlobalOptional } from '../context/AudioGlobalContext';

export const STATUT_AUDIO_RESUME = 'ملخّص صوتي — قيد مراجعة الأستاذ';
export const STATUT_AUDIO_RESUME_VALIDE = 'المُلخّص الصوتي للدرس';

interface Props {
  lessonId: string;
  /** عرض مضغوط داخل مشغّل البروتوكول (المرحلة 1 والمرحلة 5) */
  compact?: boolean;
  /** إخفاء كتلة النصّ المكتوب عندما يكون معروضًا سلفًا في البطاقة الأمّ */
  masquerTexte?: boolean;
  /** بدء التشغيل تلقائيًا عند فتح المشغّل بنقرة واحدة من المكتبة الصوتية */
  lectureAuto?: boolean;
  /** تجاوز اختياري لرابط R2 (للاختبارات أو المعاينة المحلية) */
  baseUrl?: string;
  /** تجاوز اختياري لحالة الشبكة في الاختبارات الوحدوية */
  horsLigneForce?: boolean;
}

function IcoLecture() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4 shrink-0" aria-hidden="true">
      <path d="M8 5.5v13l11-6.5-11-6.5Z" />
    </svg>
  );
}

function IcoPause() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4 shrink-0" aria-hidden="true">
      <rect x="6" y="5" width="4" height="14" rx="1" />
      <rect x="14" y="5" width="4" height="14" rx="1" />
    </svg>
  );
}

function IcoRecul10() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4 shrink-0" aria-hidden="true">
      <path
        d="M12 5a7 7 0 1 1-6.3 4M7 5H4v3"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function LecteurAudioResume({
  lessonId,
  compact = false,
  masquerTexte = false,
  lectureAuto = false,
  baseUrl,
  horsLigneForce,
}: Props) {
  const [pistes, setPistes] = useState<PisteAudioLecon[] | null>(() => lireAudioLeconsCache());
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const arreterRef = useRef<() => void>(() => {
    const el = audioRef.current;
    if (el && typeof el.pause === 'function') {
      el.pause();
    }
    setEnLecture(false);
  });
  const [enLecture, setEnLecture] = useState(false);
  const [position, setPosition] = useState(0);
  const [duree, setDuree] = useState(0);
  const [indexVitesse, setIndexVitesse] = useState<number>(0);
  const [enLigne, setEnLigne] = useState<boolean>(() =>
    horsLigneForce !== undefined
      ? !horsLigneForce
      : typeof navigator === 'undefined'
        ? true
        : navigator.onLine !== false,
  );
  const [enCache, setEnCache] = useState(false);
  const [erreurReseau, setErreurReseau] = useState(false);
  const [texteOuvertManuel, setTexteOuvertManuel] = useState<boolean | null>(null);
  const [enLectureVoix, setEnLectureVoix] = useState(false);

  useEffect(() => {
    if (pistes) return;
    let actif = true;
    void chargerAudioLecons()
      .then((liste) => {
        if (actif) setPistes(liste);
      })
      .catch(() => {
        /* دون اتصال وقبل التنزيل: نُخفي المشغّل بهدوء دون أي خطأ */
      });
    return () => {
      actif = false;
    };
  }, [pistes]);

  useEffect(() => {
    if (horsLigneForce !== undefined) {
      setEnLigne(!horsLigneForce);
      return;
    }
    if (typeof window === 'undefined') return;
    const surEnLigne = () => {
      setEnLigne(true);
      setErreurReseau(false);
    };
    const surHorsLigne = () => setEnLigne(false);
    window.addEventListener('online', surEnLigne);
    window.addEventListener('offline', surHorsLigne);
    return () => {
      window.removeEventListener('online', surEnLigne);
      window.removeEventListener('offline', surHorsLigne);
    };
  }, [horsLigneForce]);

  const piste = pistes?.find((p) => p.lessonId === lessonId);
  const url = piste ? urlAudioLecon(piste.fichier, baseUrl) : null;

  useEffect(() => {
    const el = audioRef.current;
    if (el && !el.paused && typeof el.pause === 'function') {
      el.pause();
    }
    setEnLecture(false);
    setPosition(0);
    setDuree(piste?.dureeSecondes ?? 0);
    setErreurReseau(false);
    setEnCache(false);
    setTexteOuvertManuel(null);
    let actif = true;
    if (url && typeof caches !== 'undefined') {
      void caches
        .match(url)
        .then((hit) => {
          if (actif && hit) setEnCache(true);
        })
        .catch(() => {
          /* caches غير متاحة أو محظورة: نتابع بهدوء */
        });
    }
    return () => {
      actif = false;
      const cible = el ?? audioRef.current;
      if (cible && !cible.paused && typeof cible.pause === 'function') {
        cible.pause();
      }
      arreterVoixArabe();
      setEnLectureVoix(false);
      libererLecteurAudio(arreterRef.current);
    };
  }, [piste?.lessonId, piste?.dureeSecondes, url]);

  const audioGlobal = useAudioGlobalOptional();
  const pisteIdGlobal = piste ? `resume-${piste.lessonId}` : '';
  const estPisteGlobale = Boolean(audioGlobal && piste && audioGlobal.piste?.id === pisteIdGlobal);
  const vitesse = estPisteGlobale && audioGlobal ? audioGlobal.vitesse : VITESSES_AUDIO[indexVitesse];

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = vitesse;
    }
  }, [vitesse]);

  useEffect(() => {
    if (!enLigne && !enCache && enLecture) {
      if (audioRef.current && typeof audioRef.current.pause === 'function') {
        audioRef.current.pause();
      }
      libererLecteurAudio(arreterRef.current);
      setEnLecture(false);
    }
  }, [enLigne, enCache, enLecture]);

  useEffect(() => {
    if (!lectureAuto || !piste || !url || (!enLigne && !enCache)) return;
    const el = audioRef.current;
    if (!el || typeof el.play !== 'function') return;
    activerLecteurAudio(arreterRef.current);
    el.playbackRate = vitesse;
    try {
      const promesse = el.play();
      if (promesse && typeof promesse.then === 'function') {
        void promesse
          .then(() => {
            setEnLecture(true);
            setErreurReseau(false);
          })
          .catch((err: unknown) => {
            libererLecteurAudio(arreterRef.current);
            setEnLecture(false);
            const nom = err instanceof Error ? err.name : '';
            if (nom !== 'NotAllowedError' && nom !== 'AbortError') {
              setErreurReseau(true);
            }
          });
      } else {
        setEnLecture(true);
      }
    } catch {
      libererLecteurAudio(arreterRef.current);
      setEnLecture(false);
    }
    // تشغيل تلقائي عند فتح سطر محدّد فقط (وليس عند تغيير السرعة أو حالة الشبكة لاحقًا)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lectureAuto, piste?.lessonId, url]);

  if (!piste) return null;

  const indisponibleHorsLigne = !url || (!enLigne && !enCache) || erreurReseau;
  const positionAffichee = estPisteGlobale && audioGlobal ? audioGlobal.position : position;
  const dureeAffichee = estPisteGlobale && audioGlobal && audioGlobal.duree > 0 ? audioGlobal.duree : duree;
  const enLectureAffichee =
    estPisteGlobale && audioGlobal ? audioGlobal.enLecture || audioGlobal.enLectureVoix : enLecture;
  const dureeTotale = Math.max(1, Math.round(dureeAffichee || piste.dureeSecondes));
  // في وضع الدرس الكامل وعند غياب الصوت، نعرض نصّ الملخّص المكتوب مباشرةً ليستفيد التلميذ بلا إنترنت.
  const texteOuvert = texteOuvertManuel ?? (!compact && indisponibleHorsLigne);

  function basculerLecture() {
    if (indisponibleHorsLigne || !url || !piste) return;
    if (audioGlobal) {
      setErreurReseau(false);
      if (estPisteGlobale) {
        audioGlobal.basculerLecture();
      } else {
        audioGlobal.chargerEtLire({
          id: pisteIdGlobal,
          url,
          titreAr: `ملخّص: ${piste.titreAr}`,
          sousTitreAr: 'المُلخّص الصوتي',
          dureeEstimee: piste.dureeSecondes,
          texteFallbackAr: piste.texteAr,
        });
      }
      return;
    }
    const el = audioRef.current;
    if (!el) return;
    if (enLecture) {
      el.pause();
      libererLecteurAudio(arreterRef.current);
      setEnLecture(false);
      return;
    }
    try {
      activerLecteurAudio(arreterRef.current);
      el.playbackRate = vitesse;
      const promesse = el.play();
      if (promesse && typeof promesse.then === 'function') {
        void promesse
          .then(() => {
            setEnLecture(true);
            setErreurReseau(false);
          })
          .catch(() => {
            libererLecteurAudio(arreterRef.current);
            setEnLecture(false);
            setErreurReseau(true);
          });
      } else {
        setEnLecture(true);
      }
    } catch {
      libererLecteurAudio(arreterRef.current);
      setEnLecture(false);
      setErreurReseau(true);
    }
  }

  function reculer10Secondes() {
    if (estPisteGlobale && audioGlobal) {
      audioGlobal.reculer10();
      return;
    }
    const cible = Math.max(0, position - 10);
    setPosition(cible);
    if (audioRef.current) {
      audioRef.current.currentTime = cible;
    }
  }

  function deplacerCurseur(valeur: number) {
    if (estPisteGlobale && audioGlobal) {
      audioGlobal.deplacer(valeur);
      return;
    }
    setPosition(valeur);
    if (audioRef.current) {
      audioRef.current.currentTime = valeur;
    }
  }

  function cyclerVitesse() {
    if (estPisteGlobale && audioGlobal) {
      audioGlobal.cyclerVitesse();
      return;
    }
    setIndexVitesse((i) => (i + 1) % VITESSES_AUDIO.length);
  }

  return (
    <section
      dir="rtl"
      aria-label={`ملخّص صوتي للدرس: ${piste.titreAr}`}
      className={`rounded-2xl border border-sage bg-sage-soft/50 ${compact ? 'p-3' : 'p-3.5'}`}
    >
      <div className="flex items-center gap-3">
        <div
          className={`relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-paper text-forest ring-1 transition-shadow ${
            enLectureAffichee || enLectureVoix
              ? 'ring-2 ring-forest/70'
              : 'ring-sage'
          }`}
          data-etat-lecture={enLectureAffichee || enLectureVoix ? 'actif' : 'repos'}
          aria-hidden="true"
        >
          <span
            className="studio-audio-wave"
            data-playing={enLectureAffichee || enLectureVoix ? 'true' : 'false'}
          >
            <span />
            <span />
            <span />
          </span>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold text-forest-deep">
              {piste.reviewed ? STATUT_AUDIO_RESUME_VALIDE : STATUT_AUDIO_RESUME}
            </span>
            <span
              className="rounded-full bg-paper px-2 py-0.5 text-[10px] font-bold tabular-nums text-mute"
              dir="ltr"
            >
              {formatDureeAudio(dureeAffichee || piste.dureeSecondes)}
            </span>
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={basculerLecture}
              disabled={indisponibleHorsLigne}
              aria-label={
                enLectureAffichee
                  ? 'إيقاف مؤقّت للملخّص الصوتي'
                  : 'استمع للملخّص الصوتي'
              }
              className={`inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest ${
                indisponibleHorsLigne
                  ? 'cursor-not-allowed border border-line bg-cream text-mute'
                  : 'bg-forest text-paper hover:bg-forest-deep'
              }`}
            >
              {enLectureAffichee ? <IcoPause /> : <IcoLecture />}
              <span>
                {enLectureAffichee ? 'إيقاف مؤقّت' : 'استمع للملخّص الصوتي'}
              </span>
            </button>

            <button
              type="button"
              onClick={reculer10Secondes}
              disabled={indisponibleHorsLigne}
              aria-label="رجوع عشر ثوانٍ"
              className="inline-flex items-center gap-1 rounded-xl border border-line bg-paper px-2.5 py-1.5 text-[11px] font-bold text-ink-soft transition-colors hover:border-forest disabled:cursor-not-allowed disabled:opacity-50"
            >
              <IcoRecul10 />
              <span dir="ltr">−10s</span>
            </button>

            <button
              type="button"
              onClick={cyclerVitesse}
              disabled={indisponibleHorsLigne}
              aria-label={`سرعة التشغيل ${vitesse}`}
              className="rounded-xl border border-line bg-paper px-2.5 py-1.5 text-[11px] font-bold text-forest transition-colors hover:border-forest disabled:cursor-not-allowed disabled:opacity-50"
              dir="ltr"
            >
              {vitesse}×
            </button>
          </div>
        </div>
      </div>

      {url && (
        <audio
          ref={audioRef}
          src={url}
          preload="none"
          onPlay={() => {
            activerLecteurAudio(arreterRef.current);
            setEnLecture(true);
          }}
          onPause={() => {
            libererLecteurAudio(arreterRef.current);
            setEnLecture(false);
          }}
          onTimeUpdate={(e) => setPosition(e.currentTarget.currentTime)}
          onLoadedMetadata={(e) => {
            e.currentTarget.playbackRate = vitesse;
            if (Number.isFinite(e.currentTarget.duration) && e.currentTarget.duration > 0) {
              setDuree(e.currentTarget.duration);
            }
          }}
          onEnded={() => {
            libererLecteurAudio(arreterRef.current);
            setEnLecture(false);
          }}
          onError={() => {
            libererLecteurAudio(arreterRef.current);
            setEnLecture(false);
            setErreurReseau(true);
          }}
        />
      )}

      <div className="mt-2.5 flex items-center gap-2" dir="ltr">
        <span className="w-9 text-[11px] font-bold tabular-nums text-mute">
          {formatDureeAudio(positionAffichee)}
        </span>
        <input
          type="range"
          min={0}
          max={dureeTotale}
          step={1}
          value={Math.min(Math.round(positionAffichee), dureeTotale)}
          disabled={indisponibleHorsLigne}
          onChange={(e) => deplacerCurseur(Number(e.target.value))}
          aria-label="شريط تقدّم الملخّص الصوتي"
          aria-valuetext={`${formatDureeAudio(positionAffichee)} من ${formatDureeAudio(dureeTotale)}`}
          className="h-1.5 flex-1 cursor-pointer accent-forest disabled:cursor-not-allowed disabled:opacity-50"
        />
        <span className="w-9 text-end text-[11px] tabular-nums text-mute">
          {formatDureeAudio(dureeTotale)}
        </span>
      </div>

      {indisponibleHorsLigne && (
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-paper/80 px-3 py-1.5">
          <p role="status" className="text-[11px] font-bold text-mute">
            {MESSAGE_AUDIO_RESUME_HORS_LIGNE}
          </p>
          {paroleDisponible() && (
            <button
              type="button"
              onClick={() => {
                if (enLectureVoix) {
                  arreterVoixArabe();
                  setEnLectureVoix(false);
                  return;
                }
                lireVoixArabe(piste.texteAr, {
                  vitesse,
                  onDebut: () => setEnLectureVoix(true),
                  onFin: () => setEnLectureVoix(false),
                });
              }}
              className="rounded-lg border border-forest/40 bg-sage-soft px-2.5 py-1 text-[11px] font-extrabold text-forest-deep hover:bg-sage"
            >
              {enLectureVoix ? 'إيقاف القراءة' : 'قراءة فورية للملخّص الصوتي'}
            </button>
          )}
        </div>
      )}

      {!masquerTexte && (
        <div className="mt-2.5 border-t border-sage/60 pt-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setTexteOuvertManuel(!texteOuvert)}
              aria-expanded={texteOuvert}
              className="text-[11px] font-bold text-forest hover:underline"
            >
              {texteOuvert
                ? 'إخفاء الملخّص المكتوب'
                : 'قراءة الملخّص المكتوب (متاح بلا إنترنت)'}
            </button>
            <span className="rounded-full bg-paper px-2 py-0.5 text-[10px] font-bold text-forest-deep">
              نصّ الملخّص · يعمل بلا إنترنت
            </span>
          </div>
          {texteOuvert && (
            <div className="mt-2 rounded-xl border border-line bg-paper p-3">
              <p className="text-[11px] font-bold text-forest-deep">
                الملخّص المكتوب — {piste.titreAr}
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-ink">
                {piste.texteAr}
              </p>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
```

### C.7. `src/components/BoutonMoustakchif.tsx` (complet)

```tsx
// src/components/BoutonMoustakchif.tsx
// زرّ سياقي خفيف داخل الدروس والتمارين يفتح «المستكشف» بسؤال جاهز في حقل الإدخال (لا يُرسل تلقائيًّا).

import { demanderAuMoustakchif } from '../utils/moustakchifBridge';
import { IcoDiscussion } from './Icones';

interface Props {
  question: string;
  origine?: string;
  libelle?: string;
  compact?: boolean;
  className?: string;
}

export default function BoutonMoustakchif({
  question,
  origine,
  libelle = 'اسأل المستكشف',
  compact = false,
  className = '',
}: Props) {
  return (
    <button
      type="button"
      onClick={() => demanderAuMoustakchif(question, origine, 'chat')}
      className={`inline-flex items-center justify-center gap-2 rounded-xl border border-forest/30 bg-sage-soft font-extrabold text-forest transition-colors hover:border-forest hover:bg-forest hover:text-paper ${
        compact ? 'min-h-[36px] px-3 py-1.5 text-xs' : 'min-h-[42px] px-4 py-2 text-xs'
      } ${className}`}
    >
      <span className="block h-4 w-4 shrink-0">
        <IcoDiscussion />
      </span>
      <span>{libelle}</span>
    </button>
  );
}
```

### C.8. `src/data/leconsPassives.ts` (complet)

```ts
// الدروس النصّية التفاعلية (25 ملف HTML → 46 درسًا)
// كل درس يربط بملفه المصدر + الفصل المطلوب + سؤال الدرس (الإشكالية).
// تُعرض داخل قارئ الدروس ثم تُربط بالطريقة الستة (ProtocoleRunner).

export interface LeconPassive {
  lessonId: string;
  fichier: string;
  chapitre?: string;
  question: string;
}

export const LECONS_PASSIVES: Record<string, LeconPassive> = {
  phase1_chapitres_1_2: { lessonId: 'phase1_chapitres_1_2', fichier: 'phase1_chapitres_1_2.html', chapitre: 'ch1', question: 'أين يتمّ تركيب البروتين في الخلية الإفرازية؟' },
  lecon_transcription: { lessonId: 'lecon_transcription', fichier: 'lecon_transcription.html', chapitre: 'ch3', question: 'كيف تنتقل نسخة من المعلومة الوراثية من النواة إلى الهيولى رغم بقاء ADN في النواة؟' },
  phase1_chapitres_1_2_2: { lessonId: 'phase1_chapitres_1_2_2', fichier: 'phase1_chapitres_1_2.html', chapitre: 'ch2', question: 'كيف نترجم 4 أحرف إلى 20 كلمة؟' },
  phase2_chapitres_3_4: { lessonId: 'phase2_chapitres_3_4', fichier: 'phase2_chapitres_3_4.html', chapitre: 'ch3', question: 'كيف يتحول الـ ARNm إلى سلسلة بيبتيدية في أجزاء من الثانية؟' },
  lecon_representation: { lessonId: 'lecon_representation', fichier: 'lecon_representation.html', chapitre: undefined, question: 'ثلاث صور مختلفة لجزيء واحد، فأيها البنية الحقيقية؟' },
  phase2_chapitres_3_4_2: { lessonId: 'phase2_chapitres_3_4_2', fichier: 'phase2_chapitres_3_4.html', chapitre: 'ch4', question: 'لماذا يفقد البروتين وظيفته إذا تغيّر شكله؟' },
  phase3_chapitres_5_6: { lessonId: 'phase3_chapitres_5_6', fichier: 'phase3_chapitres_5_6.html', chapitre: 'ch5', question: 'كيف يؤدي تغير حمض أميني واحد إلى مرض قاتل؟' },
  phase3_chapitres_5_6_2: { lessonId: 'phase3_chapitres_5_6_2', fichier: 'phase3_chapitres_5_6.html', chapitre: 'ch6', question: 'كيف تنجز الإنزيمات تفاعلات معقدة في درجة حرارة الجسم (37°C)؟' },
  lecon_activite_structure: { lessonId: 'lecon_activite_structure', fichier: 'lecon_activite_structure.html', chapitre: undefined, question: 'نفس النشا يُهضم في الفم ولا يُهضم في المعدة، فلماذا؟' },
  phase4_chapitres_7_8: { lessonId: 'phase4_chapitres_7_8', fichier: 'phase4_chapitres_7_8.html', chapitre: 'ch7', question: 'لماذا يعمل إنزيم الببسين في المعدة (pH = 2) ويتوقف في الأمعاء؟' },
  phase4_chapitres_7_8_2: { lessonId: 'phase4_chapitres_7_8_2', fichier: 'phase4_chapitres_7_8.html', chapitre: 'ch8', question: 'لماذا نحفظ اللحوم واللقاحات في الثلاجة (0°C إلى 4°C) ولا نغليها؟' },
  phase5_chapitres_9_10: { lessonId: 'phase5_chapitres_9_10', fichier: 'phase5_chapitres_9_10.html', chapitre: 'ch9', question: 'لماذا يرفض الجسم زرع الأعضاء من شخص آخر؟' },
  phase5_chapitres_9_10_2: { lessonId: 'phase5_chapitres_9_10_2', fichier: 'phase5_chapitres_9_10.html', chapitre: 'ch10', question: 'لماذا تكون الزمرة O معطياً عاماً بينما الزمرة AB مستقبلاً عاماً؟' },
  phase6_chapitres_11_12: { lessonId: 'phase6_chapitres_11_12', fichier: 'phase6_chapitres_11_12.html', chapitre: 'ch11', question: 'كيف يحمي المصل المناعي حيواناً من سم الكزاز القاتل؟' },
  phase6_chapitres_11_12_2: { lessonId: 'phase6_chapitres_11_12_2', fichier: 'phase6_chapitres_11_12.html', chapitre: 'ch12', question: 'هل يقوم الجسم المضاد بقتل المستضد بنفسه؟' },
  phase7_chapitres_13_14: { lessonId: 'phase7_chapitres_13_14', fichier: 'phase7_chapitres_13_14.html', chapitre: 'ch13', question: 'كيف يقضي الجسم على الفيروسات المختبئة داخل الخلايا المصابة؟' },
  phase7_chapitres_13_14_2: { lessonId: 'phase7_chapitres_13_14_2', fichier: 'phase7_chapitres_13_14.html', chapitre: 'ch14', question: 'لماذا يدمر فيروس الإيدز (VIH) المناعة بالكامل رغم أنه يهاجم خلايا LT4 فقط؟' },
  phase8_chapitres_15_16: { lessonId: 'phase8_chapitres_15_16', fichier: 'phase8_chapitres_15_16.html', chapitre: 'ch15', question: 'لماذا يكون داخل الليف العصبي سالباً وخارجه موجباً أثناء الراحة؟' },
  phase8_chapitres_15_16_2: { lessonId: 'phase8_chapitres_15_16_2', fichier: 'phase8_chapitres_15_16.html', chapitre: 'ch16', question: 'كيف تتولد وتنتقل السيالة العصبية على طول الليف العصبي في أجزاء من الملي ثانية؟' },
  phase9_chapitres_17_18: { lessonId: 'phase9_chapitres_17_18', fichier: 'phase9_chapitres_17_18.html', chapitre: 'ch17', question: 'كيف تعبر السيالة العصبية الفراغ الفاصل بين خليتين عصبيتين؟' },
  phase9_chapitres_17_18_2: { lessonId: 'phase9_chapitres_17_18_2', fichier: 'phase9_chapitres_17_18.html', chapitre: 'ch18', question: 'كيف تتخذ الخلية العصبية الحركية قرار الانقباض أو الاسترخاء عندما تتلقى آلاف السيالات المتضادة؟' },
  phase10_chapitres_19_20: { lessonId: 'phase10_chapitres_19_20', fichier: 'phase10_chapitres_19_20.html', chapitre: 'ch19', question: 'كيف يوقف المورفين آلام الحروق والعمليات الجراحية الشديدة؟' },
  phase10_chapitres_19_20_2: { lessonId: 'phase10_chapitres_19_20_2', fichier: 'phase10_chapitres_19_20.html', chapitre: 'ch20', question: 'كيف تحول النباتات الخضراء أشعة الشمس إلى مادة عضوية (النشاء)؟' },
  phase11_chapitres_21_22_2: { lessonId: 'phase11_chapitres_21_22_2', fichier: 'phase11_chapitres_21_22.html', chapitre: 'ch21', question: 'من أين يأتي الأكسجين الذي نتنفسه؟ من غاز CO₂ أم من الماء H₂O؟' },
  phase12_chapitres_23_24: { lessonId: 'phase12_chapitres_23_24', fichier: 'phase12_chapitres_23_24.html', chapitre: 'ch23', question: 'كيف يبني النبات جذوعه وأوراقه وثماره انطلاقا من غاز في الهواء؟' },
  phase12_chapitres_23_24_2: { lessonId: 'phase12_chapitres_23_24_2', fichier: 'phase12_chapitres_23_24.html', chapitre: 'ch24', question: 'لماذا تتوقف المرحلة الكيميوحيوية في الظلام بعد ثوانٍ رغم أنها لا تتطلب ضوءاً؟' },
  phase13_chapitres_25_26: { lessonId: 'phase13_chapitres_25_26', fichier: 'phase13_chapitres_25_26.html', chapitre: 'ch25', question: 'كيف تستخرج الخلية الطاقة الأولية من الغلوكوز حتى في غياب الأكسجين؟' },
  phase13_chapitres_25_26_2: { lessonId: 'phase13_chapitres_25_26_2', fichier: 'phase13_chapitres_25_26.html', chapitre: 'ch26', question: 'كيف يحرر الميتوكوندري الطاقة الهائلة المخزنة في حمض البيروفيك؟' },
  phase14_chapitres_27_28: { lessonId: 'phase14_chapitres_27_28', fichier: 'phase14_chapitres_27_28.html', chapitre: 'ch27', question: 'لماذا نموت خلال دقائق معدودة إذا انقطع عنا الأكسجين؟' },
  phase14_chapitres_27_28_2: { lessonId: 'phase14_chapitres_27_28_2', fichier: 'phase14_chapitres_27_28.html', chapitre: 'ch28', question: 'كيف تعيش خلايا الخميرة أو عضلاتنا المجهدة دون أكسجين؟' },
  phase15_chapitres_29_30: { lessonId: 'phase15_chapitres_29_30', fichier: 'phase15_chapitres_29_30.html', chapitre: 'ch29', question: 'لماذا تتشابه آليات إنتاج الـ ATP في الصانعة والميتوكوندري رغم اختلاف وظائفهما؟' },
  phase15_chapitres_29_30_2: { lessonId: 'phase15_chapitres_29_30_2', fichier: 'phase15_chapitres_29_30.html', chapitre: 'ch30', question: 'كيف يستمر توازن الحياة على كوكب الأرض منذ ملايين السنين دون نفاد الأكسجين أو الكربون؟' },
  phase16_chapitres_31_32: { lessonId: 'phase16_chapitres_31_32', fichier: 'phase16_chapitres_31_32.html', chapitre: 'ch31', question: 'لماذا تتمركز 90% من زلازل وبراكين العالم في أحزمة جغرافية ضيقة جداً؟' },
  phase16_chapitres_31_32_2: { lessonId: 'phase16_chapitres_31_32_2', fichier: 'phase16_chapitres_31_32.html', chapitre: 'ch32', question: 'كيف نثبت أن قاع المحيط الأطلسي يتسع وأن قارة إفريقيا تبتعد عن أمريكا؟' },
  phase17_chapitres_33_34: { lessonId: 'phase17_chapitres_33_34', fichier: 'phase17_chapitres_33_34.html', chapitre: 'ch33', question: 'لماذا لا يزداد حجم الأرض رغم الاتساع المستمر لقاع المحيطات عند الظهرات؟' },
  phase17_chapitres_33_34_2: { lessonId: 'phase17_chapitres_33_34_2', fichier: 'phase17_chapitres_33_34.html', chapitre: 'ch34', question: 'كيف ينصهر صخر البيريدوتيت في منطقة الغوص عند حرارة منخفضة (800°C)؟' },
  phase18_chapitres_35_36: { lessonId: 'phase18_chapitres_35_36', fichier: 'phase18_chapitres_35_36.html', chapitre: 'ch35', question: 'من أين تأتي الحرارة الهائلة التي تذيب الصخور وتدفع البراكين؟' },
  phase18_chapitres_35_36_2: { lessonId: 'phase18_chapitres_35_36_2', fichier: 'phase18_chapitres_35_36.html', chapitre: 'ch36', question: 'كيف تتحول الحرارة الصامتة في باطن الأرض إلى محرك جبار يحرك القارات؟' },
  phase19_chapitres_37_38: { lessonId: 'phase19_chapitres_37_38', fichier: 'phase19_chapitres_37_38.html', chapitre: 'ch37', question: 'كيف عرفنا أن باطن الأرض مكون من طبقات وأن نواتها الخارجية سائلة دون حفر الأرض؟' },
  phase19_chapitres_37_38_2: { lessonId: 'phase19_chapitres_37_38_2', fichier: 'phase19_chapitres_37_38.html', chapitre: 'ch38', question: 'لماذا يختلف التركيب المعدني لصخور القارات عن صخور قاع المحيطات وأعماق البرنس؟' },
  phase20_chapitres_39_40: { lessonId: 'phase20_chapitres_39_40', fichier: 'phase20_chapitres_39_40.html', chapitre: 'ch39', question: 'لماذا يبقى حديد النواة الداخلية (البذرة) صلباً رغم أن حرارته تفوق 5000°C؟' },
  phase20_chapitres_39_40_2: { lessonId: 'phase20_chapitres_39_40_2', fichier: 'phase20_chapitres_39_40.html', chapitre: 'ch40', question: 'لماذا تنثني بعض الصخور كالمطاط بينما تنكسر صخور أخرى كالزجاج؟' },
  phase21_chapitres_41_42: { lessonId: 'phase21_chapitres_41_42', fichier: 'phase21_chapitres_41_42.html', chapitre: 'ch41', question: 'كيف ينصهر البيريدوتيت الجاف تحت الظهرة المحيطية رغم غياب الماء؟' },
  phase21_chapitres_41_42_2: { lessonId: 'phase21_chapitres_41_42_2', fichier: 'phase21_chapitres_41_42.html', chapitre: 'ch42', question: 'كيف تكونت قمة إيفرست (8848 متر) وسلسلة الأطلس التلي؟' },
  phase22_chapitres_43_44: { lessonId: 'phase22_chapitres_43_44', fichier: 'phase22_chapitres_43_44.html', chapitre: 'ch43', question: 'هل الصخور مواد جامدة لا تتغير أبداً بمرور الزمن؟' },
  phase22_chapitres_43_44_2: { lessonId: 'phase22_chapitres_43_44_2', fichier: 'phase22_chapitres_43_44.html', chapitre: 'ch44', question: 'كيف تختزن صحراء الجزائر الجافة أكبر احتياطيات البترول والغاز والمياه العذبة في العالم؟' },
};

// رابط الدرس (مع تفعيل الفصل الصحيح عبر #hash)
export function urlLecon(lessonId: string): string {
  const l = LECONS_PASSIVES[lessonId];
  if (!l) return '';
  // BASE_URL évite les 404 lorsque l'application est servie sous un sous-chemin.
  const base = import.meta.env.BASE_URL.endsWith('/') ? import.meta.env.BASE_URL : `${import.meta.env.BASE_URL}/`;
  return `${base}lecons/${l.fichier}${l.chapitre ? '#' + l.chapitre : ''}`;
}

// هل لهذا الدرس محتوى نصّي تفاعلي؟
export function aContenuLecon(lessonId: string): boolean {
  return Boolean(LECONS_PASSIVES[lessonId]);
}

// سؤال الدرس (الإشكالية المحفّزة)
export function questionLecon(lessonId: string): string {
  return LECONS_PASSIVES[lessonId]?.question ?? '';
}
```

### C.9. Inventaire des 25 fichiers HTML sous `public/lecons/`

| Fichier | Taille (Ko) | Taille (octets) |
| --- | --- | --- |
| `public/lecons/lecon_activite_structure.html` | 71.7 Ko | 73418 o |
| `public/lecons/lecon_representation.html` | 70.3 Ko | 72035 o |
| `public/lecons/lecon_transcription.html` | 78.8 Ko | 80663 o |
| `public/lecons/phase10_chapitres_19_20.html` | 90.3 Ko | 92496 o |
| `public/lecons/phase11_chapitres_21_22.html` | 86.5 Ko | 88580 o |
| `public/lecons/phase12_chapitres_23_24.html` | 88.9 Ko | 91023 o |
| `public/lecons/phase13_chapitres_25_26.html` | 88.7 Ko | 90817 o |
| `public/lecons/phase14_chapitres_27_28.html` | 88.4 Ko | 90561 o |
| `public/lecons/phase15_chapitres_29_30.html` | 89.8 Ko | 91945 o |
| `public/lecons/phase16_chapitres_31_32.html` | 81.9 Ko | 83848 o |
| `public/lecons/phase17_chapitres_33_34.html` | 87.1 Ko | 89223 o |
| `public/lecons/phase18_chapitres_35_36.html` | 86.4 Ko | 88472 o |
| `public/lecons/phase19_chapitres_37_38.html` | 87.4 Ko | 89453 o |
| `public/lecons/phase1_chapitres_1_2.html` | 83.4 Ko | 85387 o |
| `public/lecons/phase20_chapitres_39_40.html` | 92.6 Ko | 94790 o |
| `public/lecons/phase21_chapitres_41_42.html` | 85.2 Ko | 87227 o |
| `public/lecons/phase22_chapitres_43_44.html` | 94.5 Ko | 96731 o |
| `public/lecons/phase2_chapitres_3_4.html` | 92.0 Ko | 94216 o |
| `public/lecons/phase3_chapitres_5_6.html` | 88.2 Ko | 90281 o |
| `public/lecons/phase4_chapitres_7_8.html` | 89.9 Ko | 92028 o |
| `public/lecons/phase5_chapitres_9_10.html` | 80.3 Ko | 82243 o |
| `public/lecons/phase6_chapitres_11_12.html` | 83.8 Ko | 85835 o |
| `public/lecons/phase7_chapitres_13_14.html` | 94.9 Ko | 97222 o |
| `public/lecons/phase8_chapitres_15_16.html` | 84.8 Ko | 86843 o |
| `public/lecons/phase9_chapitres_17_18.html` | 87.0 Ko | 89125 o |

### C.10. Contenu brut intégral — Leçon 1 : `phase16_chapitres_31_32.html` (`u9`, تحديد الصفائح التكتونية)

```text
بوصلة العلوم | المرحلة 16: النشاط 31 والنشاط 32 
 📖 1-1 وضعية 
 🔬 1-2 تحليل 
 🧪 1-3 محاكي 
 ✅ 1-4 تقويم 
 ❓ 2-1 إشكالية 
 🔬 2-2 تحليل 
 🧪 2-3 محاكي 
 ✅ 2-4 تقويم 
 📝 خلاصة 
 المجال الثالث: التكتونية العامة • الوحدة 1: النشاط التكتوني للصفائح
 النشاط 1: مفهوم الصفيحة التكتونية وتحديد حدودها بالنشاط الزلزالي والبركاني
 🎯 الهدف العلمي: عرّف الغلاف الصخري والاستينوسفير، وبيّن أن سطح الأرض مقسم إلى صفائح صلبة تتحدد بأحزمة ضيقة وشديدة النشاط الزلزالي والبركاني.
 ⏱️ المدة التقديرية للتعلم الذاتي: 25 دقيقة
 1 
 وضعية الانطلاق وبناء الإشكالية العلميـة 
 ⚠️ لماذا تتمركز 90% من زلازل وبراكين العالم في أحزمة جغرافية ضيقة جداً؟
 عند رسم خريطة زلازل وبراكين الأرض، نلاحظ أنها لا تتوزع عشوائياً، بل تشكل أحزمة وخطوطاً ضيقة جداً تحيط بمساحات شاسعة وهادئة تكتونياً. ما الذي تمثله هذه المساحات الهادئة (الصفائح التكتونية)؟ وماذا يبرر هذا النشاط العنيف عند حدودها المشتركة؟ 
 2 
 التحليل المنهجي لمقطع في الغلاف الصخري (الصلب) العائم فوق الاستينوسفير (المطاطي) 
 مقطع رأسي يبين الغلاف الصخري (Lithosphère) وأنواع الحدود التكتونية الثلاثة
 مقطع رأسي في الغلاف الصخري وأنواع الحدود التكتونية 
 الغلاف الصخري — حركات التباعد والتقارب والأستينوسفير 
 الحدّ 
 الحركة 
 ظهرة (تباعد) 
 صفيحة محيطية 1 + صفيحة محيطية 2 — خلق قشرة جديدة 
 Divergence 
 ↔ تباعد 
 غوص (تقارب) 
 صفيحة محيطية باردة وكثيفة تغوص تحت صفيحة قارية 3 
 Convergence 
 ↘ غوص 
 الاستينوسفير 
 مطاطي لدن ساخن — محرّك حركة الصفائح 
 الأستينوسفير 
 لدن 
 الحدود الثلاثة: ظهرة (تباعد) · غوص (تقارب) · تصادم قاري (سلسلة جبال). 
 💡 الغلاف الصخري صلب وسميك (100 كم) يطفو فوق الاستينوسفير اللدن.
 منهجية البكالوريا: المفاهيم التكتونية الأساسية 
 ما هي الصفيحة التكتونية؟ وما أنواع حدودها؟
 الصفيحة التكتونية ( Plaque tectonique ): هي مساحة شاسعة وصلبة وهادئة تكتونياً من الغلاف الصخري ( Lithosphère )، تحدها أحزمة ضيقة نشطة بالزلازل والبراكين، وتصنف حدودها إلى 3 أنواع:
 • حدود البناء والتباعد ( Limites divergentes الظهرات المحيطية ): تتسع عندها المحيطات وتتولد قشرة محيطية جديدة (براكين طفحية وزلازل سطحية).
 • حدود الهدم والتقارب ( Limites convergentes مناطق الغوص ): تغوص صفيحة محيطية كثيفة تحت صفيحة قارية (زلازل عميقة وبراكين انفجارية).
 • حدود محافظة ( Limites conservatives الفوالق التحويلية ): انزلاق أفقي للصفائح دون بناء أو هدم.
 3 
 محاكي حدود الصفائح التكتونية التفاعلي 
 اضغط على نوع الحد التكتوني لمعاينة مميزاته الجيولوجية والزلزالية:
 🌋 محور الظهرة المحيطية (حدود تباعد) 
 💥 منطقة الغوص (حدود تقارب وهدم) 
 ↔️ فالق تحويلي (حدود محافظة) 
 🌋 محور الظهرة المحيطية (Dorsale)
 تتميز بقوى شد وتباعد تؤدي إلى صعود الماغما البازلتية الساخنة من الاستينوسفير. تشهد براكين بازلتية طفحية هادئة و زلازل سطحية قليلة العمق ( تتبع خسف الظهرة ( Rift ).
 4 
 تقويم النشاط 1: أسئلة البكالوريا المتكررة 
 1. ما هو الفرق الفيزيائي الذي يسمح للغلاف الصخري ( Lithosphère ) بالطفو والحركة فوق الاستينوسفير ( Asthénosphère )؟
 أ) الغلاف الصخري صلب وبارد، بينما الاستينوسفير لدن ومطاطي ( Ductile ) وأعلى حرارة بسبب سرعة الموجات الزلزالية المنخفضة (منطقة LVZ ). 
 ب) الغلاف الصخري سائل والاستينوسفير صلب. 
 ج) كلاهما صلب ومحكم الارتباط. 
 المجال الثالث: التكتونية العامة • الوحدة 1: النشاط التكتوني للصفائح
 النشاط 2: شواهد اتساع قاع المحيط والمغناطيسية القديمة (Paléomagnétisme)
 🎯 الهدف العلمي: بيّن اتساع قاع المحيط بالأدلة الرسوبية (عمر وسُمك الرسوبيات) والأدلة المغناطيسية (تناوب الأشرطة المغناطيسية المتناظرة بالنسبة للظهرة).
 ⏱️ المدة التقديرية للتعلم الذاتي: 25 دقيقة
 1 
 الإشكالية الجيولوجية لاتساع المحيطات 
 ⚠️ كيف نثبت أن قاع المحيط الأطلسي يتسع وأن قارة إفريقيا تبتعد عن أمريكا؟
 في عام 1912، طرح ألفريد فيغنر نظرية زحزحة القارات مستنداً لتطابق السواحل والمستحاثات، لكنه عجز عن تفسير المحرك! وفي ستينيات القرن الماضي، قدمت سفن الحفر البحري والمسح المغناطيسي البرهان القاطع على اتساع قاع المحيط ( Expansion océanique ) انطلاقاً من الظهرات. كيف تثبت دراسة صخور البازلت والرسوبيات البحرية هذا الاتساع المستمر؟ 
 2 
 التحليل المنهجي للأشرطة المغناطيسية المتناظرة وعمر الرسوبيات 
 تناوب أشرطة المغناطيسية العادية والمقلوبة وسُمك الرسوبيات على جانبي الظهرة
 تناوب أشرطة المغناطيسية وسمك الرسوبيات على جانبي الظهرة 
 الاختلالات المغناطيسية — التناظر على جانبي محور الظهرة 
 محور الظهرة (Rift) 
 0 
 حديث جدًا ≈ 0 سنة 
 أشرطة عادية ومقلوبة متعاقبة 
 الجانبان المتقابلان 
 ↔ 
 رسوبيات قديمة وسميكة 
 أشرطة متناظرة الجانبين 
 اتساع وتباعد القاع نحو القارات 
 كلما بعدنا عن المحور زاد عمر الرسوبيات وسمكها — دليل توسع القاع. 
 💡 التناظر التام للأشرطة بالنسبة لمحور الظهرة يثبت عمل الظهرة كمصنع مستمر لقاع المحيط.
 الأدلة القاطعة في البكالوريا 
 ما هي شواهد اتساع قاع المحيط؟
 الشاهد الرسوبي (الحفر البحري): كلما ابتعدنا عن محور الظهرة واقتربنا من القارات، يزداد عمر الرسوبيات ويزداد سُمكها . وهذا يثبت أن القاع القريب من الظهرة حديث التكوين، والقاع البعيد قديم.
 الشاهد المغناطيسي ( Paléomagnétisme ): تحتوي صخور البازلت على معادن مغناطيسية (المغنيتيت) تسجل اتجاه الحقل المغناطيسي للأرض وقت تصلبها. نلاحظ وجود أشرطة مغناطيسية عادية ومقلوبة متناظرة تماماً بالنسبة لمحور الظهرة، مما يثبت أن القاع يتشكل باستمرار ويندفع بالتساوي نحو الجانبين.
 3 
 محاكي اتساع قاع المحيط والمغناطيسية القديمة 
 اضغط لاختبار عمر وسُمك الرسوبيات حسب المسافة من محور الظهرة:
 🌋 عند محور الظهرة مباشرة (المسافة = 0 كم) 
 🌊 على مسافة متوسطة (500 كم من الظهرة) 
 🏖️ بالقرب من الساحل القاري (1500 كم من الظهرة) 
 🌋 عند محور الظهرة مباشرة
 صخور بازلتية حديثة التكوين جداً (عمرها يقارب 0 سنة). سُمك الرسوبيات معدوم تماماً (0 متر) لعدم مرور وقت يسمح بترسب المستحاثات.
 📝 
 خلاصة الدرس 
 🎯 حدّد الصفائح التكتونية وشواهد اتساع قاع المحيط انطلاقاً من الظهرات.
 ينقسم الغلاف الصخري الصلب (الليتوسفير = القشرة + الجزء العلوي الصلب من البرنس) إلى صفائح تكتونية تطفو وتتحرك فوق الأستينوسفير اللدن.
 تُحدَّد حدود الصفائح بأحزمة ضيقة شديدة النشاط الزلزالي والبركاني: حدود تباعد (ظهرات)، حدود تقارب (غوص وتصادم)، وحدود محافظة (فوالق تحويلية).
 يزداد عمر وسُمك الرسوبيات البحرية كلما ابتعدنا عن محور الظهرة المحيطية، مما يثبت أن القاع القريب من الظهرة حديث التكوين.
 يسجل بازلت قاع المحيط تناوباً للأشرطة المغناطيسية العادية والمقلوبة متناظراً على جانبي محور الظهرة (المغناطيسية القديمة).
 تثبت هذه الشواهد تشكّل قشرة محيطية جديدة باستمرار عند الظهرات واتساع قاع المحيط وتباعد القارات.
 🔑 المصطلح المفتاحي في البكالوريا: الصفائح التكتونية / اتساع قاع المحيط والمغناطيسية القديمة
 4 
 تقويم النشاط 2: أسئلة البكالوريا المتكررة 
 1. ماذا يدل التناظر الهندسي التام لأشرطة المغناطيسية القديمة (العادية والمقلوبة) على جانبي محور الظهرة المحيطية؟
 أ) يدل على أن صخور قاع المحيط تتشكل بشكل مستمر وبسرعة متساوية من صعود الماغما في محور الظهرة، وتندفع نحو الجانبين بشكل متناظر مع مرور الزمن. 
 ب) يدل على أن الأرض تتوقف عن الدوران. 
 ج) يدل على أن المحيط يتقلص وينكمش في محور الظهرة.
```

### C.11. Contenu brut intégral — Leçon 2 : `lecon_transcription.html` (`u1`, الاستنساخ)

```text
بوصلة العلوم | استنساخ المعلومات الوراثية 
 📖 1 وضعية 
 🔬 2 تحليل 
 🧪 3 محاكي 
 📝 4 خلاصة 
 ✅ 5 تقويم 
 📝 خلاصة 
 المجال الأول: التخصص الوظيفي للبروتينات • الوحدة الأولى: تركيب البروتين
 النشاط 3: استنساخ المعلومات الوراثية (La Transcription)
 🎯 الهدف العلمي: حدّد مقر وآلية التصنيع الحيوي لجزيئة الـ ARNm انطلاقا من الـ ADN.
 ⏱️ المدة التقديرية للتعلم الذاتي: 20 دقيقة (بدون معلم)
 1 
 وضعية الانطلاق وبناء الإشكالية العلميـة 
 ⚠️ التناقض الظاهري (مفتاح فهم الدرس)
 تتواجد المعلومات الوراثية ADN داخل النواة عند حقيقيات النوى، بينما تتم عملية تركيب البروتينات في الهيولى (السيتوبلازم) . علما أن جزيئة الـ ADN لا تغادر النواة أبدا بسبب حجمها الجزيئي الضخم، كيف تنتقل نسخة من هذه المعلومات إلى الهيولى لتركيب البروتين الخاص بها؟
 لحل هذه الإشكالية، اقترح العلماء وجود وسيط كيميائي (جزيئة ناقلة) ينقل الرسالة الوراثية من النواة إلى الهيولى. سميت هذه الجزيئة بـ الـ ARNm (حمض ريبي نووي رسول - ARN messager) .
 2 
 التحليل المنهجي للتجربة التاريخية (إثبات دور ومقر تصنيع الـ ARNm) 
 🧪 تجربة التصوير الإشعاعي الذاتي 
 🔬 الملاحظة بالمجهر الإلكتروني (ظاهرة الاستنساخ) 
 شروط ونتائج التجربة (بقع إشعاعية للـ اليوراسيل المشع ³H)
 ⏱️ بعد 15 دقيقة (حضن في ³H-Uracile) 
 الهيولى (خالية من الإشعاع) 
 النواة 
 النتيجة: الإشعاع متمركز كلياً داخل النواة 
 نقل إلى وسط 
 غير مشع (Chasse) 
 ⏱️ بعد 90 دقيقة (في وسط غير مشع) 
 الهيولى (مقر تراكم الإشعاع) 
 النواة 
 (شبه منعدم) 
 النتيجة: هجرة ARNm من النواة إلى الهيولى 
 🔴 النقاط الحمراء تمثل الإشعاع (اليوراسيل المشع المدمج في الـ ARNm ).
 منهجية البكالوريا: تحليل وثيقة 
 كيف نجيب عن السؤال: "حلل نتائج التجربة ثم استنتج؟"
 1. التعريف بالوثيقة: تمثل الوثيقة تتبع مسار الإشعاع في خلية حيوانية بعد حضنها في وسط يحتوي على اليوراسيل المشع (قاعدة مميزة للـ ARN ).
 2. الملاحظة (التحليل الصارم دون تفسير): 
 • بعد 15 دقيقة : يتمركز الإشعاع كليا داخل النواة .
 • بعد 90 دقيقة : ينتقل الإشعاع من النواة ليستقر في الهيولى .
 3. الاستنتاج الدقيق: يتم تركيب الـ ARNm داخل النواة ، ثم ينتقل إلى الهيولى حاملا معه نسخة من المعلومات الوراثية.
 صورة بالمجهر الإلكتروني ورسم تخطيطي لـ "شجرة الاستنساخ (صورة ميلر)"
 شجرة الاستنساخ (صورة ميلر): فروع استنساخ متعددة على خيط ADN واحد 
 الاستنساخ المتعدّد — صورة مجهرية ورسم تفسيري 
 الأساس: خيط الـ ADN 
 ADN 
 خيط الـ ADN 
 اتجاه الاستنساخ ➡️ 
 صورة بالمجهر الإلكتروني 
 كل فرع = ARNm قيد التشكل؛ الفروع الأطول أقدم في الزمن (بدأت استنساخها مبكراً)، والأقصر أحدث. 
 🟢 الخيوط الخضراء المتدرجة في الطول تمثل جزيئات الـ ARNm قيد التشكل، 🟠 الكريات البرتقالية تمثل إنزيم ARN polymérase .
 منهجية البكالوريا: استخراج المعلومات من الشكل 
 ماذا نستفيد من ظاهرة التعدد الاستنساخي؟
 تظهر الصورة ارتباط عدة جزيئات من إنزيم ARN polymérase (ARN بوليميراز) بنفس مورثة الـ ADN في آن واحد، مما يسمح بإنتاج كميات هائلة من جزيئات الـ ARNm خلال فترة زمنية قصيرة.
 قاعدة تحديد اتجاه الاستنساخ في أسئلة البكالوريا: 
 يتجه الاستنساخ دائما من الجهة التي تكون فيها خيوط الـ ARNm قصيرة (بداية المورثة) نحو الجهة التي تكون فيها خيوط الـ ARNm طويلة (نهاية المورثة) .
 3 
 المحاكي التفاعلي لآلية الاستنساخ (قاعدة تكامل القواعد الآزوتية) 
 يقوم إنزيم الـ ARN polymérase بفتح سلسلتي الـ ADN ، ويقرأ السلسلة المستنسخة ( Brin transcrit 3'→5' ) ليركب جزيئة الـ ARNm عن طريق ربط النكليوتيدات الريبية الحرة بالتكامل:
 سلسلة الـ ADN المستنسخة (Brin Transcrit 3'→5'):
 3'- T A C - G C T - A A G - C T A - A T T -5'
 سلسلة الـ ARNm المتشكلة (اضغط على الزر لتركيب النكليوتيدات):
 5'- _ _ _ - _ _ _ - _ _ _ - _ _ _ - _ _ _ -3'
 ⚡ إضافة الرامزة التالية 
 🔄 إعادة المحاكاة 
 💡 تنبيه هام جدا لبكالوريا العلوم التجريبية: فرق بين السلسلة المستنسخة وغير المستنسخة!
 الـ ARNm يتكامل مع السلسلة المستنسخة ( Brin Transcrit 3'→5' ). حيث تقابل التايمين T قاعدة الأدينين A ، وتقابل الأدينين A قاعدة اليوراسيل U (وليس T !).
 الـ ARNm يطابق السلسلة غير المستنسخة ( Brin Non Transcrit 5'→3' ) مع استبدال كل قاعدة تايمين T بقاعدة يوراسيل U .
 🧬 نضج الـ ARNm في النواة: القطع غير الدالة (Introns) والدالة (Exons)
 الـ ARNm الناتج مباشرة عن الاستنساخ يدعى ARNm ما قبل الرسول (pre-messenger ARNm). قبل خروجه من النواة، تُحذَف منه قطع تُدعى القطع غير الدالة (Introns) لأنها لا تُترجم إلى أحماض أمينية، وتبقى القطع الدالة (Exons) التي تُترجم فعلاً إلى أحماض أمينية. النتيجة: ARNm ناضج أقصر طولاً يغادر النواة إلى الهيولى.
 هذه الظاهرة (النضج/الإزالة) موجودة فقط في الخلايا حقيقية النواة (الإنسان، الحيوان، النبات).
 في أوليات النواة (البكتيريا) لا يوجد نضج: الترجمة تنطلق على الـ ARNm مباشرة أثناء استنساخه.
 الفرق بين ARNm الأولي (طويل، به Introns) و ARNm ناضج (أقصر، Exons فقط) سؤال ثابت في البكالوريا.
 4 
 الخلاصة المعتمدة في البكالوريا (الرسم التخطيطي + النص العلمي) 
 ✍️ النص العلمي النموذجي (معايير تنقيط المصحح في البكالوريا):
 مقدمة (طرح الإشكالية)
 يعتبر الـ ADN الدعامة الجزيئية للمعلومات الوراثية ويتموضع داخل النواة عند حقيقيات النوى، بينما يتم تركيب البروتينات في الهيولى. فكيف تنتقل نسخة من المعلومة الوراثية من النواة إلى الهيولى؟
 العرض (مراحل الاستنساخ)
 تتم عملية الاستنساخ داخل النواة بتدخل إنزيم الـ ARN polymérase وفق ثلاث مراحل متتالية:
 • مرحلة البداية: يرتبط إنزيم الـ ARN polymérase بـ منطقة البداية للمورثة، فيقوم بفتح سلسلتي الـ ADN بعد تكسير الروابط الهيدروجينية، ويبدأ بدمج النكليوتيدات الريبية الحرة.
 • مرحلة الاستطالة: ينتقل الإنزيم على طول السلسلة المستنسخة ( 3'→5' )، ويستمر في ربط النكليوتيدات الريبية وفق مبدأ التكامل ( A يقابلها U ، و C يقابلها G )، فتستطيل جزيئة الـ ARNm .
 • مرحلة النهاية: يصل الإنزيم إلى تسلسل النهاية ، فينفصل عن الـ ADN ، وتتحرر جزيئة الـ ARNm المتشكلة، وتلتحم سلسلتا الـ ADN من جديد.
 خاتمة (الإجابة عن الإشكالية)
 يؤدي الاستنساخ إلى تشكل الـ ARNm الذي يغادر النواة عبر الثقوب النووية نحو الهيولى ليكون قالبًا لتركيب البروتين الخاص.
 📝 
 خلاصة الدرس 
 🎯 حدّد مقر وآلية استنساخ جزيئة الـ ARNm انطلاقاً من الـ ADN.
 يجري الاستنساخ في النواة انطلاقاً من إحدى سلسلتي الـ ADN (السلسلة المستنسخة).
 يحتاج الاستنساخ إلى إنزيم ARN بوليميراز وإلى نيوكليوتيدات ثلاثية الفوسفات (ATP, GTP, CTP, UTP).
 يقرأ الإنزيم السلسلة باتجاه 3'→5' ويركب الـ ARNm باتجاه 5'→3' وفق مبدأ التكامل (A-U, T-A, G-C).
 ينطلق الاستنساخ عند المنطلق (Promoteur) ويتوقف عند تسلسل النهاية (نهاية المورّثة).
 يخرج الـ ARNm الناضج إلى الهيولى ليتوجه إلى الريبوزوم حيث الترجمة.
 🔑 المصطلح المفتاحي في البكالوريا: استنساخ المعلومات الوراثية (Transcription)
 5 
 التقويم الذاتي الفوري (اختبر استيعابك دون مساعدة) 
 1. ما هو الإنزيم المسؤول حصريا عن عملية استنساخ الـ ARNm ؟
 أ) إنزيم ADN Polymérase 
 ب) إنزيم ARN Polymérase 
 ج) إنزيم الهيليكاز ( Hélicase ) 
 2. إذا كانت قطعة من السلسلة غير المستنسخة للـ ADN تحمل التسلسل 5'- ATG CGC -3' ، فإن تسلسل الـ ARNm الموافق هو:
 أ) 5'- UAC GCG -3' 
 ب) 5'- AUG CGC -3' 
 ج) 5'- TAC GCG -3'
```
