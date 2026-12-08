// شاشة الاحتفال — عند إنهاء كل مرحلة يخرج شخصية «بوصلة العلوم» يصفّق ويشجّع،
// مع ألعاب نارية وصوت تصفيق (Web Audio، بلا ملفات) والملخّص الذهبي جاهزًا للطباعة
// والحفظ. لا نسبة، لا عدّ تنازلي، لا لوم — تشجيع فقط ثم متابعة الباقي.

import { useEffect, useRef } from 'react';
import type { EditorialStatus, LessonGoldSummary } from '../data/lessonGoldSummaries';
import { nb } from '../utils/dates';
import { sonApplaudissement } from '../utils/son';

// ───────────── شارة الحالة التحريرية (شفافية تربوية، تدقيق F3) ─────────────
// Honnêteté éditoriale : on affiche le statut réel du résumé. Jamais « validé par un
// professeur » sans reviewedBy réel. Sans statut de révision → bandeau « à recouper ».
const LIBELLE_STATUT: Record<EditorialStatus, { label: string; tone: string }> = {
  manuel_officiel_verifie: {
    label: 'مطابق للمنشور الرسمي',
    tone: 'border-forest bg-sage text-forest-deep',
  },
  adaptation_pedagogique: {
    label: 'صياغة تربوية · تُقارن بالكتاب',
    tone: 'border-gold-soft bg-gold-soft/60 text-forest-deep',
  },
  a_valider_enseignant: {
    label: 'مسودّة · في انتظار مراجعة أستاذ',
    tone: 'border-sage bg-sage-soft/60 text-forest',
  },
};

export function BadgeEditorial({ lecon }: { lecon: LessonGoldSummary }) {
  const s = LIBELLE_STATUT[lecon.status] ?? LIBELLE_STATUT.a_valider_enseignant;
  const relu = lecon.review?.reviewed;
  return (
    <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-[10px]">
      <span className={`rounded-full border px-2.5 py-1 font-bold ${s.tone}`}>{s.label}</span>
      {!relu && (
        <span className="rounded-full border border-line bg-paper px-2.5 py-1 font-bold text-mute">
          يُنصح بمقارنته بكتاب المدرسة وأستاذك
        </span>
      )}
    </div>
  );
}

// ───────────── الشخصية: بوصلة العلوم — Mascotte pirate (image, تعمل دون إنترنت) ─────────────

export function PersonnageKunz({ className = '' }: { className?: string }) {
  return (
    <img
      src="/mascotte.webp"
      alt="شخصية بوصلة العلوم"
      width={500}
      height={500}
      draggable={false}
      className={className}
    />
  );
}

// ───────────── الألعاب النارية (canvas خفيف، بلا مكتبات) ─────────────

const COULEURS_FETE = ['#7fb896', '#a3d9c1', '#2f5d47', '#5e8f6f', '#e8f0e4', '#d1ead9'];

function FeuxArtifice() {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const c2d = cv.getContext('2d');
    if (!c2d) return;
    const canvas: HTMLCanvasElement = cv;
    const ctx: CanvasRenderingContext2D = c2d;
    const doux =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let raf = 0;
    let largeur = 0;
    let hauteur = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    function redim() {
      largeur = canvas.clientWidth || window.innerWidth;
      hauteur = canvas.clientHeight || window.innerHeight;
      canvas.width = Math.max(1, Math.round(largeur * dpr));
      canvas.height = Math.max(1, Math.round(hauteur * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    redim();
    window.addEventListener('resize', redim);

    interface Etincelle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      vie: number;
      max: number;
      c: string;
    }
    const etincelles: Etincelle[] = [];
    const debut = performance.now();
    let dernierLancement = 0;

    function eclater() {
      const x = largeur * (0.12 + Math.random() * 0.76);
      const y = hauteur * (0.1 + Math.random() * 0.45);
      const c = COULEURS_FETE[Math.floor(Math.random() * COULEURS_FETE.length)];
      const n = 26 + Math.floor(Math.random() * 22);
      const force = 2.2 + Math.random() * 2.4;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + Math.random() * 0.4;
        const v = force * (0.55 + Math.random() * 0.65);
        etincelles.push({
          x,
          y,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v,
          vie: 0,
          max: 55 + Math.random() * 40,
          c,
        });
      }
    }

    function boucle(t: number) {
      ctx.clearRect(0, 0, largeur, hauteur);
      const ecoule = t - debut;
      if (!doux && ecoule < 5000 && t - dernierLancement > 430) {
        dernierLancement = t;
        eclater();
      }

      ctx.globalCompositeOperation = 'lighter';
      for (let i = etincelles.length - 1; i >= 0; i--) {
        const e = etincelles[i];
        e.vie++;
        e.vy += 0.045;
        e.vx *= 0.985;
        e.vy *= 0.985;
        e.x += e.vx;
        e.y += e.vy;
        const alpha = Math.max(0, 1 - e.vie / e.max);
        if (alpha <= 0) {
          etincelles.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = alpha;
        ctx.fillStyle = e.c;
        ctx.beginPath();
        ctx.arc(e.x, e.y, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';

      // انتهت الألعاب: نوقف الحلقة حتى لا تُستهلك البطارية
      if (ecoule > 5200 && etincelles.length === 0) return;
      raf = requestAnimationFrame(boucle);
    }
    raf = requestAnimationFrame(boucle);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', redim);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      className="pointer-events-none fixed inset-0 h-full w-full"
      aria-hidden="true"
    />
  );
}

// ───────────── شاشة الاحتفال ─────────────

interface Props {
  lecon: LessonGoldSummary;
  titre: string;
  numero: number;
  total: number;
  derniere: boolean;
  onContinuer: () => void;
  /** زر الرجوع: الخروج من الدرس مباشرة من شاشة الاحتفال. */
  onQuitter?: () => void;
}

export default function EcranCelebration({
  lecon,
  titre,
  numero,
  total,
  derniere,
  onContinuer,
  onQuitter,
}: Props) {
  // التصفيق يبدأ لحظة ظهور الشاشة (紧接着 نقرة التلميذ — مسموح بتشغيل الصوت)
  useEffect(() => {
    sonApplaudissement();
  }, []);

  return (
    <div className="ecran-fete fixed inset-0 z-50 overflow-y-auto bg-gradient-to-b from-forest-deep via-forest-deep to-forest">
      <FeuxArtifice />

      <div className="relative z-10 mx-auto max-w-2xl px-4 py-8">
        {/* زر الرجوع — كل صفحة كاملة الشاشة لها مخرج */}
        {onQuitter && (
          <button
            onClick={onQuitter}
            className="mb-3 flex h-9 items-center gap-1.5 rounded-xl border border-on-primary/20 bg-on-primary/10 px-3 text-xs font-bold text-on-primary backdrop-blur transition-colors hover:bg-on-primary/20"
            aria-label="رجوع إلى الدرس"
          >
            <span aria-hidden>→</span>
            خروج من الدرس
          </button>
        )}
        {/* بطاقة الاحتفال */}
        <div className="animate-pop-in relative overflow-hidden rounded-3xl border border-gold-soft/60 bg-paper p-6 text-center shadow-2xl">
          {/* هالة ذهبية مشعة خلف الشخصية */}
          <div
            aria-hidden
            className="pointer-events-none absolute left-1/2 top-0 h-56 w-56 -translate-x-1/2 -translate-y-1/3 rounded-full bg-gold/25 blur-3xl"
          />
          {/* ليزرة ذهبية علوية */}
          <div
            aria-hidden
            className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-l from-transparent via-gold to-transparent"
          />
          <div className="relative">
            <PersonnageKunz className="animate-salue mx-auto h-44 w-auto" />

            <p className="eyebrow mt-3 text-gold">
              أنهيتَ المرحلة {nb(numero)} من {nb(total)}
            </p>
            <h1 className="font-naskh mt-1.5 text-2xl font-bold text-forest-deep">
              {derniere ? 'أنهيتَ الدرس كاملًا!' : 'أحسنت — واصِل، الباقي أقرب ممّا تظن'}
            </h1>
          </div>

          {/* فقاعة كلام الشخصية */}
          <div className="relative mx-auto mt-4 w-fit max-w-sm rounded-2xl border border-sage bg-sage-soft px-4 py-3">
            <span className="absolute -top-2 left-1/2 h-3.5 w-3.5 -translate-x-1/2 rotate-45 border-t border-l border-sage bg-sage-soft" />
            <p className="text-sm font-bold leading-relaxed text-forest-deep">
              {derniere
                ? 'أنا فخور بك! هذه ثروتك نحو البكالوريا — اطبع الملخّص الذهبي واحفظه، وسنراجعه معًا.'
                : 'تصفيق لك! كل مرحلة تُنجزها تبني استعدادك — خذ نفسًا ثم تابع بقية المراحل، أنا معك.'}
            </p>
          </div>

          <div className="relative mt-5 flex flex-col gap-2">
            <button onClick={onContinuer} className="btn btn-primary aurora w-full overflow-hidden text-base">
              {derniere ? 'إنهاء الدرس ←' : `متابعة ← المرحلة ${nb(numero + 1)}`}
            </button>
            <button onClick={() => window.print()} className="btn btn-ghost w-full">
              🖨️ اطبع الملخّص الذهبي لاحفظه
            </button>
          </div>
        </div>

        {/* الملخّص الذهبي — هذا ما يُطبع وحده */}
        <section
          id="zone-impression"
          className="relative mt-4 overflow-hidden rounded-3xl border border-gold-soft bg-paper p-5 text-right shadow-xl"
        >
          {/* ليزرة ذهبية + تظليل دافئ خفيف → إحساس بمخطوط thenّ */}
          <div
            aria-hidden
            className="absolute inset-x-0 top-0 h-1 bg-gradient-to-l from-transparent via-gold to-transparent"
          />
          <div className="mb-4 border-b-2 border-gold-soft pb-3 text-center">
            <p className="text-[11px] font-bold tracking-[0.2em] text-gold">بوصلة العلوم Lite</p>
            <h2 className="font-naskh mt-1 text-xl font-bold text-forest-deep">
              الملخّص الذهبي · {titre}
            </h2>
            <BadgeEditorial lecon={lecon} />
          </div>

          <section>
            <p className="eyebrow">إشكالية الدرس</p>
            <p className="mt-1.5 text-sm font-bold leading-relaxed text-ink">{lecon.missionAr}</p>
          </section>

          <section className="mt-5">
            <p className="eyebrow">السلسلة السببية للدرس</p>
            <ol className="mt-2 space-y-2">
              {lecon.mechanismAr.map((etape, i) => (
                <li
                  key={i}
                  className="flex gap-3 rounded-2xl border border-line bg-cream/60 p-3"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-forest text-[11px] font-bold text-paper">
                    {nb(i + 1)}
                  </span>
                  <span className="text-sm leading-relaxed text-ink-soft">{etape}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mt-5">
            <p className="eyebrow">الدليل الوثائقي</p>
            <p className="mt-1.5 rounded-2xl border border-sage bg-sage-soft p-3 text-sm leading-relaxed text-forest-deep">
              {lecon.evidenceAr}
            </p>
          </section>

          {lecon.bacSentenceFrameAr && (
            <section className="mt-5">
              <p className="eyebrow">بنية الإجابة في البكالوريا</p>
              <p className="mt-1.5 rounded-2xl border border-line bg-cream/60 p-3 text-sm leading-relaxed text-ink-soft">
                {lecon.bacSentenceFrameAr}
              </p>
            </section>
          )}

          <section className="mt-5">
            <p className="eyebrow">الخطأ الشائع</p>
            <p className="mt-1.5 rounded-2xl border border-clay-soft bg-clay-soft/50 p-3 text-sm leading-relaxed text-clay">
              {lecon.commonErrorAr}
            </p>
          </section>

          <section className="mt-5">
            <p className="eyebrow">سؤال الاسترجاع</p>
            <p className="mt-1.5 text-sm font-bold leading-relaxed text-ink">
              {lecon.recallQuestionAr}
            </p>
          </section>

          <section className="mt-5">
            <p className="eyebrow">الكلمات المفتاحية</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {lecon.vocabulary.map((v) => (
                <span
                  key={v}
                  className="rounded-full border border-gold-soft bg-gold-soft/50 px-3 py-1 text-xs font-bold text-forest-deep"
                >
                  {v}
                </span>
              ))}
            </div>
          </section>
        </section>
      </div>
    </div>
  );
}
