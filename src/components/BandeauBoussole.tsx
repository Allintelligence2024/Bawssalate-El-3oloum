// src/components/BandeauBoussole.tsx
// المكوّن الموحّد الوحيد لـ «بوصلة التوجيه» across all 4 tabs:
//   • نمط `studio-*` متوافق مع الوضع الفاتح والوضع الداكن عبر متغيّرات CSS.
//   • صفر SVG (حماية صرامة الاختبارات البصرية)، صفر تميمة، صفر `<textarea>`.
//   • `<BdiLtr>` على كل الأرقام والمدد والنسب، و≤ 35 كلمة ظاهرة.

import type {
  CibleBoussole,
  RecommandationBoussole,
} from '../utils/invitationMoustakchif';
import { sonClic } from '../utils/son';
import { BdiLtr } from './BdiLtr';

interface PropsCarte {
  variante?: 'carte';
  recommandation: RecommandationBoussole;
  onLancer: (rec: RecommandationBoussole) => void;
  onReporter: () => void;
}

interface PropsBilan {
  variante: 'bilan';
  titre: string;
  libelleCta: string;
  cible: CibleBoussole;
  onLancerCible: (cible: CibleBoussole) => void;
}

export type BandeauBoussoleProps = PropsCarte | PropsBilan;

/** يغلف الأرقام والكسور داخل النص بـ `<BdiLtr>` لمنع انعكاسها في RTL. */
function TexteAvecBdi({ texte }: { texte: string }) {
  const parts = texte.split(/(\d+(?:[./]\d+)?)/g);
  return (
    <>
      {parts.map((p, idx) =>
        /^\d+(?:[./]\d+)?$/.test(p) ? (
          <BdiLtr key={idx} className="tnum inline-block font-extrabold">
            {p}
          </BdiLtr>
        ) : (
          <span key={idx}>{p}</span>
        ),
      )}
    </>
  );
}

export default function BandeauBoussole(props: BandeauBoussoleProps) {
  // ── النسخة المدمجة لشاشة حصيلة نهاية حلقة الباك فقط (رابط إصلاح ذكي وحيد) ──
  if (props.variante === 'bilan') {
    return (
      <section
        dir="rtl"
        data-testid="boussole-bac-repair-card"
        aria-label="إصلاح الخطأ الأكبر في الجلسة"
        className="studio-card flex flex-wrap items-center justify-between gap-3 border-emerald-500/35 bg-[var(--studio-emerald-soft)]/55 p-3.5"
      >
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-black text-[var(--studio-emerald)]">
            بوصلة الإصلاح السريع
          </p>
          <p className="mt-0.5 text-xs font-extrabold leading-relaxed text-[var(--studio-ink)]">
            <TexteAvecBdi texte={props.titre} />
          </p>
        </div>

        <button
          type="button"
          data-testid="boussole-bac-repair-link"
          onClick={() => {
            sonClic();
            props.onLancerCible(props.cible);
          }}
          className="studio-cta-primary min-h-[40px] shrink-0 px-4 text-xs"
        >
          <span>
            <TexteAvecBdi texte={props.libelleCta} />
          </span>
          <span aria-hidden="true">←</span>
        </button>
      </section>
    );
  }

  // ── البطاقة الوحيدة لـ «اليوم» («الخطوة التالية») ──
  const { recommandation, onLancer, onReporter } = props;

  return (
    <section
      dir="rtl"
      data-testid="bandeau-boussole"
      data-motif={recommandation.motif}
      data-escalade={recommandation.etapeEscalade}
      aria-label={recommandation.eyebrow}
      className="studio-card studio-enter space-y-3 border-emerald-500/35 p-4"
      style={{ '--studio-stagger': 1.25 } as React.CSSProperties}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className="inline-block h-2 w-2 shrink-0 rounded-full bg-[var(--studio-emerald)]"
            aria-hidden="true"
          />
          <span className="text-[11px] font-black text-[var(--studio-emerald)]">
            <TexteAvecBdi texte={recommandation.eyebrow} />
          </span>
        </div>

        <span className="studio-brass-tag tnum px-2 py-0.5 text-[10.5px]">
          <TexteAvecBdi texte={recommandation.badgeDuree} />
        </span>
      </div>

      <div className="space-y-1">
        <h2 className="font-naskh text-[15px] font-black leading-snug text-[var(--studio-ink)] sm:text-base">
          <TexteAvecBdi texte={recommandation.titre} />
        </h2>
        <p className="text-xs font-medium leading-relaxed text-[var(--studio-ink-muted)]">
          <TexteAvecBdi texte={recommandation.corps} />
        </p>
      </div>

      <div className="flex items-center gap-2 pt-0.5">
        <button
          type="button"
          data-testid="boussole-btn-go"
          onClick={() => {
            sonClic();
            onLancer(recommandation);
          }}
          className="studio-cta-primary min-h-[44px] flex-1 px-4 text-xs sm:text-sm"
        >
          <span>
            <TexteAvecBdi texte={recommandation.libelleCta} />
          </span>
          <span aria-hidden="true">←</span>
        </button>

        <button
          type="button"
          data-testid="boussole-btn-later"
          onClick={() => {
            sonClic();
            onReporter();
          }}
          className="studio-btn-quiet min-h-[44px] shrink-0 px-3.5 text-xs font-bold text-[var(--studio-ink-muted)] hover:text-[var(--studio-ink)]"
        >
          لاحقًا
        </button>
      </div>
    </section>
  );
}
