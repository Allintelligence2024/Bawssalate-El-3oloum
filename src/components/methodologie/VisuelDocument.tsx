// عرض الوثيقة العلمية في «مختبر الإجابة»:
// - صور .webp حقيقية من مكتبة الدروس داخل إطار واضح مع إمكانية التكبير
// - رسوم كمية دقيقة (منحنى إنزيمي بالأرقام + جدول مقارنة طفرة محاذي بدقة دون أي تداخل نصي)
import { useState } from 'react';
import type { VisuelType } from '../../data/methodologie/laboReponse';

interface Props {
  visuel: VisuelType;
  titreDocument: string;
}

/** منحنى كمّي دقيق لتغيّر السرعة الابتدائية بدلالة درجة الحرارة (5°C ← 70°C) */
function CourbeEnzymeTemperature() {
  // نظام إحداثيات نظيف (dir="ltr" للرسم العددي، ونصوص عربية محددة المرساة بدقة)
  return (
    <div className="fond-schema-clair overflow-hidden rounded-2xl border border-line p-4">
      <div className="mb-2 flex items-center justify-between gap-2 text-xs font-bold text-[#183d31]">
        <span>السرعة الابتدائية Vi (%) بدلالة درجة الحرارة (°C)</span>
        <span className="tnum text-[#5c7367]">pH أمثل ثابت</span>
      </div>
      <svg
        viewBox="0 0 540 245"
        className="h-auto w-full"
        role="img"
        aria-label="منحنى تغيّر سرعة التفاعل الإنزيمي بدلالة درجة الحرارة من 5 إلى 70 درجة مئوية، الذروة 100 بالمئة عند 37 درجة والانعدام عند 60 درجة"
        style={{ direction: 'ltr' }}
      >
        {/* تظليل المجالات الثلاثة بلطف */}
        <rect x="64" y="24" width="160" height="170" fill="#eef6ea" opacity="0.65" />
        <rect x="224" y="24" width="60" height="170" fill="#f9f2e3" opacity="0.85" />
        <rect x="284" y="24" width="220" height="170" fill="#fdecec" opacity="0.55" />

        {/* خطوط الشبكة الأفقية */}
        {[0, 25, 50, 75, 100].map((v) => {
          const y = 194 - (v / 100) * 160;
          return (
            <g key={v}>
              <line x1="64" y1={y} x2="504" y2={y} stroke="#dfe5d7" strokeWidth="1" strokeDasharray={v === 0 ? undefined : '4 4'} />
              <text x="56" y={y + 4} textAnchor="end" fontSize="11" fontWeight="700" fill="#4e6557">
                {v}%
              </text>
            </g>
          );
        })}

        {/* خطوط المحاور */}
        <line x1="64" y1="20" x2="64" y2="194" stroke="#183d31" strokeWidth="2" />
        <line x1="64" y1="194" x2="508" y2="194" stroke="#183d31" strokeWidth="2" />

        {/* علامات محور درجة الحرارة */}
        {[
          { t: 0, x: 64 },
          { t: 10, x: 124 },
          { t: 20, x: 184 },
          { t: 37, x: 286 },
          { t: 50, x: 364 },
          { t: 60, x: 424 },
          { t: 70, x: 484 },
        ].map(({ t, x }) => (
          <g key={t}>
            <line x1={x} y1="194" x2={x} y2="200" stroke="#183d31" strokeWidth="1.5" />
            <text
              x={x}
              y="214"
              textAnchor="middle"
              fontSize="11"
              fontWeight={t === 37 || t === 60 ? '800' : '600'}
              fill={t === 37 ? '#225342' : t === 60 ? '#b91c1c' : '#4e6557'}
            >
              {t}°C
            </text>
          </g>
        ))}

        {/* خط الذروة 37°C */}
        <line x1="286" y1="34" x2="286" y2="194" stroke="#b07d22" strokeWidth="1.5" strokeDasharray="4 3" />

        {/* منحنى النشاط الإنزيمي */}
        <path
          d="M 94 186 C 140 175, 175 142, 225 90 C 254 58, 270 34, 286 34 C 312 34, 344 82, 376 138 C 396 172, 412 191, 424 194 L 484 194"
          fill="none"
          stroke="#225342"
          strokeWidth="3.5"
          strokeLinecap="round"
        />

        {/* نقاط بارزة */}
        <circle cx="124" cy="174" r="4.5" fill="#fffef8" stroke="#225342" strokeWidth="2.5" />
        <circle cx="184" cy="136" r="4.5" fill="#fffef8" stroke="#225342" strokeWidth="2.5" />
        <circle cx="286" cy="34" r="6" fill="#b07d22" stroke="#fffef8" strokeWidth="2" />
        <circle cx="424" cy="194" r="5.5" fill="#dc2626" stroke="#fffef8" strokeWidth="2" />

        {/* تسميات واضحة باتجاه عربي مضبوط بدون أي قلب للأرقام أو الرموز */}
        <text x="144" y="46" textAnchor="middle" direction="rtl" unicodeBidi="embed" fontSize="11.5" fontWeight="700" fill="#225342">
          تثبيط عكوس (برودة)
        </text>
        <text x="286" y="18" textAnchor="middle" direction="rtl" unicodeBidi="embed" fontSize="12" fontWeight="800" fill="#79531f">
          الذروة المثلى: 37°C
        </text>
        <text x="405" y="46" textAnchor="middle" direction="rtl" unicodeBidi="embed" fontSize="11.5" fontWeight="700" fill="#b91c1c">
          تخريب حراري غير عكوس
        </text>
        <text x="462" y="176" textAnchor="middle" direction="rtl" unicodeBidi="embed" fontSize="11" fontWeight="800" fill="#b91c1c">
          انعدام النشاط
        </text>
        <text x="286" y="236" textAnchor="middle" direction="rtl" unicodeBidi="embed" fontSize="12" fontWeight="700" fill="#183d31">
          درجة الحرارة (°C)
        </text>
      </svg>
    </div>
  );
}

/** جدول تسلسل وراثي محاذى بدقة (HTML/CSS نظيف — صفر قصّ أو تداخل في العربية) */
function TableauMutationAlignee() {
  const colonnes = [
    { pos: 'الرامزة 1', adnOrig: 'TAC', adnMut: 'TAC', arnOrig: 'AUG', arnMut: 'AUG', aaOrig: 'Met', aaMut: 'Met', diff: false },
    { pos: 'الرامزة 2', adnOrig: 'AAA', adnMut: 'AAT', arnOrig: 'UUU', arnMut: 'UUA', aaOrig: 'Phe', aaMut: 'Leu', diff: true },
    { pos: 'الرامزة 3', adnOrig: 'GGC', adnMut: 'GGC', arnOrig: 'CCG', arnMut: 'CCG', aaOrig: 'Pro', aaMut: 'Pro', diff: false },
    { pos: 'الرامزة 4', adnOrig: 'ATT', adnMut: 'ATT', arnOrig: 'UAA', arnMut: 'UAA', aaOrig: 'توقّف', aaMut: 'توقّف', diff: false },
  ];

  return (
    <div className="fond-schema-clair overflow-x-auto rounded-2xl border border-line p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[#183d31]">
        <span>مقارنة السلسلة المستنسخة للـ ADN وترجمتها</span>
        <span className="text-[#b91c1c]">الموضع 6: استبدال A ← T</span>
      </div>
      <table className="w-full min-w-[420px] border-collapse text-center text-xs sm:text-sm">
        <thead>
          <tr className="border-b border-[#dfe5d7] text-[#5c7367]">
            <th className="py-2 pl-2 text-right font-bold">المستوى</th>
            {colonnes.map((c) => (
              <th key={c.pos} className={`px-2 py-2 font-bold ${c.diff ? 'text-[#b91c1c]' : ''}`}>
                {c.pos}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="tnum divide-y divide-[#dfe5d7]/70 font-mono">
          <tr>
            <td className="py-2.5 pl-2 text-right font-sans text-xs font-bold text-[#183d31]">ADN عادي (3’→5’)</td>
            {colonnes.map((c) => (
              <td key={`ao-${c.pos}`} className={`px-2 py-2.5 font-bold ${c.diff ? 'bg-[#f9f2e3] text-[#183d31]' : 'text-[#183d31]'}`}>
                {c.diff ? (
                  <>
                    AA<span className="rounded bg-[#225342] px-1 text-white">A</span>
                  </>
                ) : (
                  c.adnOrig
                )}
              </td>
            ))}
          </tr>
          <tr>
            <td className="py-2.5 pl-2 text-right font-sans text-xs font-bold text-[#b91c1c]">ADN طافر (3’→5’)</td>
            {colonnes.map((c) => (
              <td key={`am-${c.pos}`} className={`px-2 py-2.5 font-bold ${c.diff ? 'bg-[#fdecec] text-[#b91c1c]' : 'text-[#4e6557]'}`}>
                {c.diff ? (
                  <>
                    AA<span className="rounded bg-[#dc2626] px-1 text-white">T</span>
                  </>
                ) : (
                  c.adnMut
                )}
              </td>
            ))}
          </tr>
          <tr>
            <td className="py-2.5 pl-2 text-right font-sans text-xs font-bold text-[#225342]">ARNm عادي ← طافر</td>
            {colonnes.map((c) => (
              <td key={`rn-${c.pos}`} className={`px-2 py-2.5 text-xs font-bold ${c.diff ? 'bg-[#fdecec]/60 text-[#b91c1c]' : 'text-[#4e6557]'}`}>
                {c.diff ? `${c.arnOrig} ← ${c.arnMut}` : c.arnOrig}
              </td>
            ))}
          </tr>
          <tr>
            <td className="py-2.5 pl-2 text-right font-sans text-xs font-bold text-[#183d31]">الحمض الأميني</td>
            {colonnes.map((c) => (
              <td key={`aa-${c.pos}`} className={`px-2 py-2.5 font-sans text-xs font-extrabold ${c.diff ? 'bg-[#fdecec] text-[#b91c1c]' : 'text-[#225342]'}`}>
                {c.diff ? `${c.aaOrig} ← ${c.aaMut}` : c.aaOrig}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
}

export default function VisuelDocument({ visuel, titreDocument }: Props) {
  const [zoom, setZoom] = useState(false);

  if (visuel.kind === 'courbe-enzyme') {
    return (
      <figure className="space-y-2">
        <CourbeEnzymeTemperature />
        <figcaption className="text-xs leading-relaxed text-mute">{visuel.legende}</figcaption>
      </figure>
    );
  }

  if (visuel.kind === 'sequence-mutation') {
    return (
      <figure className="space-y-2">
        <TableauMutationAlignee />
        <figcaption className="text-xs leading-relaxed text-mute">{visuel.legende}</figcaption>
      </figure>
    );
  }

  return (
    <>
      <figure className="space-y-2">
        <div className="fond-schema-clair relative overflow-hidden rounded-2xl border border-line p-2.5 sm:p-3">
          <img
            src={visuel.src}
            alt={visuel.alt}
            loading="eager"
            className="mx-auto max-h-72 w-full rounded-xl object-contain sm:max-h-80"
          />
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#dfe5d7] pt-2">
            <span className="text-[11px] font-bold text-[#5c7367]">{titreDocument}</span>
            <button
              type="button"
              onClick={() => setZoom(true)}
              aria-label={`تكبير ${titreDocument}`}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#dfe5d7] bg-white px-3 py-1 text-xs font-bold text-[#183d31] transition hover:border-[#225342]"
            >
              تكبير الوثيقة للفحص الدقيق
            </button>
          </div>
        </div>
        <figcaption className="text-xs leading-relaxed text-mute">{visuel.legende}</figcaption>
      </figure>

      {zoom && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`معاينة مكبّرة: ${titreDocument}`}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4"
          onClick={() => setZoom(false)}
        >
          <div
            className="fond-schema-clair max-h-[90dvh] w-full max-w-4xl overflow-auto rounded-2xl border border-line p-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between gap-3">
              <p className="text-sm font-extrabold text-[#183d31]">{titreDocument}</p>
              <button
                type="button"
                onClick={() => setZoom(false)}
                className="min-h-[40px] rounded-xl border border-[#dfe5d7] bg-white px-4 text-xs font-bold text-[#183d31] hover:border-[#225342]"
              >
                إغلاق
              </button>
            </div>
            <img src={visuel.src} alt={visuel.alt} className="mx-auto max-h-[72dvh] w-full object-contain" />
            <p className="mt-3 text-xs leading-relaxed text-[#4e6557]">{visuel.legende}</p>
          </div>
        </div>
      )}
    </>
  );
}
