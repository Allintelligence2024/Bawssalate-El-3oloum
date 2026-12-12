// تتمّة الرسوم التخطيطية العلمية لمواضيع البكالوريا الرسمية (2023–2026)
// تغطّي جميع الأشكال الجزئية (الشكل أ، ب، ج والنماذج الجزيئية) بدقّة علمية كاملة،
// وتعمل 100% دون اتّصال بعرض متجاوب 390px وبمعزولية اتّجاه <tspan direction="ltr">.

import type { ReactNode } from 'react';

function PanelHeader({
  x,
  y,
  w,
  fill,
  children,
}: {
  x: number;
  y: number;
  w: number;
  fill: string;
  children: ReactNode;
}) {
  return (
    <g>
      <rect x={x} y={y} width={w} height="20" rx="6" fill={fill} />
      <text
        x={x + w / 2}
        y={y + 13.5}
        textAnchor="middle"
        fontSize="9.2"
        fontWeight="800"
        fill="#ffffff"
        direction="rtl"
      >
        {children}
      </text>
    </g>
  );
}

/** 2026-1 ت3 — السند: مخطّط Z ونمذجة PSII (D1/D2 وموقع QB) */
export function SchemaZPsiiD12026() {
  return (
    <svg
      viewBox="0 0 420 220"
      className="w-full"
      style={{ direction: 'ltr' }}
      role="img"
      aria-label="مخطّط Z للانتقال الضوئي للإلكترونات ونمذجة موقع QB في البروتين D1"
    >
      <rect x="0" y="0" width="420" height="220" rx="10" fill="#fbfaf5" />
      <rect x="218" y="10" width="192" height="200" rx="8" fill="#eef6f0" stroke="#b9d6c2" strokeWidth="1.2" />
      <PanelHeader x={236} y={16} w={156} fill="#1e5a40">مخطّط Z · سلسلة النواقل</PanelHeader>
      <rect x="230" y="128" width="42" height="26" rx="6" fill="#15803d" />
      <text x="251" y="145" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#fff">PSII</text>
      <path d="M251 128 L251 64" stroke="#d97706" strokeWidth="2.4" />
      <polygon points="246,68 251,58 256,68" fill="#d97706" />
      <text x="242" y="100" textAnchor="end" fontSize="8" fontWeight="800" fill="#b45309">ضوء</text>
      <circle cx="286" cy="70" r="14" fill="#fef3c7" stroke="#d97706" strokeWidth="1.6" />
      <text x="286" y="73.5" textAnchor="middle" fontSize="8.8" fontWeight="900" fill="#92400e">QB</text>
      <path d="M255 64 L272 68 M300 76 L332 108" stroke="#1e5a40" strokeWidth="2" />
      <rect x="332" y="106" width="40" height="26" rx="6" fill="#0f766e" />
      <text x="352" y="123" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#fff">PSI</text>
      <path d="M352 106 L352 58 L382 58" stroke="#0f766e" strokeWidth="2" fill="none" />
      <text x="378" y="50" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#0f766e">NADPH</text>
      <text x="260" y="176" textAnchor="middle" fontSize="8.3" fontWeight="800" fill="#1e5a40">
        2H₂O → O₂ + 4H⁺ + 4e⁻
      </text>
      <text x="314" y="198" textAnchor="middle" fontSize="8.4" fontWeight="700" fill="#475569" direction="rtl">
        انتقال الإلكترونات عبر <tspan direction="ltr" unicodeBidi="isolate">QB</tspan> نحو <tspan direction="ltr" unicodeBidi="isolate">PSI</tspan>
      </text>

      <rect x="10" y="10" width="198" height="200" rx="8" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.2" />
      <PanelHeader x={24} y={16} w={170} fill="#334155">نمذجة PSII · البروتينان D1 و D2</PanelHeader>
      <rect x="24" y="54" width="74" height="82" rx="10" fill="#e2e8f0" stroke="#64748b" strokeWidth="1.4" />
      <text x="61" y="99" textAnchor="middle" fontSize="11" fontWeight="900" fill="#334155">D2</text>
      <rect x="108" y="54" width="88" height="82" rx="10" fill="#d7ebde" stroke="#1e5a40" strokeWidth="1.8" />
      <text x="152" y="72" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#1e5a40">D1</text>
      <rect x="116" y="80" width="72" height="48" rx="7" fill="#fef3c7" stroke="#d97706" strokeWidth="1.4" />
      <text x="152" y="96" textAnchor="middle" fontSize="8.8" fontWeight="900" fill="#92400e">موقع QB</text>
      <text x="152" y="109" textAnchor="middle" fontSize="7.4" fontWeight="800" fill="#78350f">Ser264 · Phe265</text>
      <text x="152" y="121" textAnchor="middle" fontSize="7.4" fontWeight="800" fill="#78350f">Phe255 · His215</text>
      <rect x="22" y="148" width="174" height="50" rx="6" fill="#ffffff" stroke="#e2e8f0" />
      <text x="109" y="167" textAnchor="middle" fontSize="8.6" fontWeight="800" fill="#1e5a40" direction="rtl">
        الأحماض الأربعة تشكّل جيب تثبيت <tspan direction="ltr" unicodeBidi="isolate">QB</tspan>
      </text>
      <text x="109" y="185" textAnchor="middle" fontSize="8.2" fontWeight="700" fill="#475569" direction="rtl">
        موضع الاستهداف المباشر لمبيد الأترازين
      </text>
    </svg>
  );
}

/** 2026-2 ت3 — الوثيقة 1 (أ): Anti-Aβ وصفائح Aβ في الدم مقابل المخ */
export function SchemaAbetaSangCerveau2026() {
  return (
    <svg
      viewBox="0 0 420 215"
      className="w-full"
      style={{ direction: 'ltr' }}
      role="img"
      aria-label="توضّع الأجسام المضادة Anti-Aβ وصفائح Aβ في الدم مقابل الدماغ"
    >
      <rect x="0" y="0" width="420" height="215" rx="10" fill="#fbfaf5" />
      <rect x="218" y="10" width="192" height="195" rx="8" fill="#eef6f0" stroke="#b9d6c2" strokeWidth="1.3" />
      <PanelHeader x={246} y={16} w={136} fill="#1e5a40">في الدم (خارج المخ)</PanelHeader>
      <circle cx="272" cy="86" r="16" fill="#fca5a5" stroke="#b91c1c" strokeWidth="1.4" />
      <text x="272" y="90" textAnchor="middle" fontSize="9" fontWeight="900" fill="#7f1d1d">Aβ</text>
      <path d="M286 76 L300 66 M286 76 L300 84 M300 75 L318 75" stroke="#1e5a40" strokeWidth="2.4" fill="none" />
      <text x="318" y="64" textAnchor="middle" fontSize="8" fontWeight="800" fill="#1e5a40">Anti-Aβ</text>
      <ellipse cx="360" cy="94" rx="28" ry="22" fill="#d1fae5" stroke="#047857" strokeWidth="1.6" />
      <text x="360" y="97" textAnchor="middle" fontSize="8.8" fontWeight="900" fill="#065f46" direction="rtl">بالعة</text>
      <rect x="228" y="138" width="172" height="56" rx="6" fill="#ffffff" stroke="#c8dfd0" />
      <text x="314" y="158" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#1e5a40" direction="rtl">
        تشكّل معقّدات <tspan direction="ltr" unicodeBidi="isolate">Anti-Aβ–Aβ</tspan>
      </text>
      <text x="314" y="177" textAnchor="middle" fontSize="8.4" fontWeight="700" fill="#334155" direction="rtl">
        تثبّت على البالعة ← بلعمة وتخلّص
      </text>

      <rect x="198" y="18" width="14" height="178" rx="4" fill="#fde68a" stroke="#b45309" strokeWidth="1.2" />
      <text x="205" y="112" textAnchor="middle" fontSize="7.5" fontWeight="900" fill="#78350f" transform="rotate(-90 205 112)">
        BBB حاجز
      </text>

      <rect x="10" y="10" width="182" height="195" rx="8" fill="#fef2f2" stroke="#fecaca" strokeWidth="1.3" />
      <PanelHeader x={34} y={16} w={134} fill="#b91c1c">في المخ (داخل الدماغ)</PanelHeader>
      <circle cx="64" cy="82" r="16" fill="#fca5a5" stroke="#b91c1c" strokeWidth="1.4" />
      <text x="64" y="86" textAnchor="middle" fontSize="9" fontWeight="900" fill="#7f1d1d">Aβ</text>
      <circle cx="118" cy="96" r="18" fill="#fca5a5" stroke="#b91c1c" strokeWidth="1.4" />
      <text x="118" y="100" textAnchor="middle" fontSize="9" fontWeight="900" fill="#7f1d1d">Aβ</text>
      <text x="101" y="60" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#b91c1c" direction="rtl">
        غياب تامّ لـ <tspan direction="ltr" unicodeBidi="isolate">Anti-Aβ</tspan>
      </text>
      <rect x="20" y="138" width="162" height="56" rx="6" fill="#ffffff" stroke="#fecaca" />
      <text x="101" y="158" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#991b1b" direction="rtl">
        صفائح <tspan direction="ltr" unicodeBidi="isolate">Aβ</tspan> متراكمة حرّة
      </text>
      <text x="101" y="177" textAnchor="middle" fontSize="8.4" fontWeight="700" fill="#475569" direction="rtl">
        لا يعبر <tspan direction="ltr" unicodeBidi="isolate">Anti-Aβ</tspan> الحاجز الدماغي
      </text>
    </svg>
  );
}

/** 2025-1 ت2 — الوثيقة 1 (ب): الصانعة الخضراء العادية (ببيرينويد) مقابل الطافرة */
export function SchemaPyrenoideDiatomee2025() {
  return (
    <svg
      viewBox="0 0 420 215"
      className="w-full"
      style={{ direction: 'ltr' }}
      role="img"
      aria-label="مقارنة بنية الصانعة الخضراء في سلالة الدياتوم العادية والطافرة"
    >
      <rect x="0" y="0" width="420" height="215" rx="10" fill="#fbfaf5" />
      <rect x="216" y="10" width="194" height="195" rx="8" fill="#eef6f0" stroke="#b9d6c2" strokeWidth="1.3" />
      <PanelHeader x={236} y={16} w={154} fill="#1e5a40">سلالة عادية (تملك بيرينويد)</PanelHeader>
      <ellipse cx="313" cy="96" rx="78" ry="44" fill="#d7ebde" stroke="#1e5a40" strokeWidth="2.2" />
      <line x1="254" y1="84" x2="372" y2="84" stroke="#15803d" strokeWidth="2" />
      <line x1="254" y1="108" x2="372" y2="108" stroke="#15803d" strokeWidth="2" />
      <ellipse cx="313" cy="96" rx="34" ry="23" fill="#fef3c7" stroke="#b45309" strokeWidth="2.2" strokeDasharray="4 2" />
      <text x="313" y="93" textAnchor="middle" fontSize="8.2" fontWeight="900" fill="#92400e" direction="rtl">بيرينويد</text>
      <text x="313" y="105" textAnchor="middle" fontSize="7.4" fontWeight="800" fill="#78350f">Rubisco + CA</text>
      <rect x="226" y="150" width="174" height="46" rx="6" fill="#ffffff" stroke="#c8dfd0" />
      <text x="313" y="168" textAnchor="middle" fontSize="8.4" fontWeight="800" fill="#1e5a40" direction="rtl">
        غشاء بروتيني يحيط بـ <tspan direction="ltr" unicodeBidi="isolate">Rubisco</tspan> وتيلاكويد
      </text>
      <text x="313" y="185" textAnchor="middle" fontSize="8.2" fontWeight="700" fill="#475569" direction="rtl">
        تركيز عالٍ لـ <tspan direction="ltr" unicodeBidi="isolate">CO₂</tspan> حول الإنزيم
      </text>

      <rect x="10" y="10" width="194" height="195" rx="8" fill="#fef2f2" stroke="#fecaca" strokeWidth="1.3" />
      <PanelHeader x={30} y={16} w={154} fill="#b91c1c">سلالة طافرة (بلا بيرينويد)</PanelHeader>
      <ellipse cx="107" cy="96" rx="78" ry="44" fill="#fee2e2" stroke="#b91c1c" strokeWidth="2.2" />
      <line x1="48" y1="84" x2="166" y2="84" stroke="#991b1b" strokeWidth="2" />
      <line x1="48" y1="108" x2="166" y2="108" stroke="#991b1b" strokeWidth="2" />
      <text x="107" y="99" textAnchor="middle" fontSize="8.2" fontWeight="800" fill="#7f1d1d">
        Rubisco + CA مبعثران
      </text>
      <rect x="20" y="150" width="174" height="46" rx="6" fill="#ffffff" stroke="#fecaca" />
      <text x="107" y="168" textAnchor="middle" fontSize="8.4" fontWeight="800" fill="#991b1b" direction="rtl">
        غياب الغشاء البروتيني للبيرينويد
      </text>
      <text x="107" y="185" textAnchor="middle" fontSize="8.2" fontWeight="700" fill="#475569" direction="rtl">
        تبدّد <tspan direction="ltr" unicodeBidi="isolate">CO₂</tspan> ← نمو ضعيف عند <tspan direction="ltr" unicodeBidi="isolate">2 µM</tspan>
      </text>
    </svg>
  );
}

/** 2025-1 ت2 — الوثيقة 2 (ج): نفاذية غشاء البيرينويد */
export function SchemaFluxPyrenoideCo22025() {
  return (
    <svg
      viewBox="0 0 420 215"
      className="w-full"
      style={{ direction: 'ltr' }}
      role="img"
      aria-label="نفاذية غشاء البيرينويد لـ HCO3- وRuDP وAPG وعدم نفاذيته لـ CO2"
    >
      <rect x="0" y="0" width="420" height="215" rx="10" fill="#fbfaf5" />
      <PanelHeader x={85} y={12} w={250} fill="#1e5a40">نفاذية الغشاء البروتيني للبيرينويد</PanelHeader>
      <rect x="78" y="46" width="264" height="122" rx="22" fill="#fef3c7" stroke="#b45309" strokeWidth="2.8" />
      <text x="210" y="64" textAnchor="middle" fontSize="8.8" fontWeight="900" fill="#92400e" direction="rtl">
        داخل البيرينويد (غشاء غير نفوذ لـ <tspan direction="ltr" unicodeBidi="isolate">CO₂</tspan>)
      </text>
      <rect x="132" y="76" width="156" height="40" rx="8" fill="#d7ebde" stroke="#1e5a40" strokeWidth="1.6" />
      <text x="210" y="93" textAnchor="middle" fontSize="8.6" fontWeight="900" fill="#1e5a40">تيلاكويد البيرينويد · CA</text>
      <text x="210" y="108" textAnchor="middle" fontSize="8.2" fontWeight="800" fill="#065f46">HCO₃⁻ + H⁺ → CO₂ + H₂O</text>

      {/* دخول HCO3- */}
      <path d="M392 96 L292 96" stroke="#0f766e" strokeWidth="2.4" />
      <polygon points="295,91 286,96 295,101" fill="#0f766e" />
      <text x="380" y="86" textAnchor="middle" fontSize="8.8" fontWeight="900" fill="#0f766e">HCO₃⁻</text>

      {/* حجز CO2 */}
      <path d="M210 116 L210 144 L290 144" stroke="#b91c1c" strokeWidth="2" fill="none" />
      <text x="242" y="138" textAnchor="middle" fontSize="8.8" fontWeight="900" fill="#b91c1c">CO₂ محجوز ✕</text>
      <text x="155" y="148" textAnchor="middle" fontSize="8.4" fontWeight="900" fill="#1e5a40">Rubisco ← تثبيت CO₂</text>

      {/* نفاذية RuDP و APG */}
      <path d="M26 90 L76 90" stroke="#1d4ed8" strokeWidth="2.2" />
      <polygon points="73,85 82,90 73,95" fill="#1d4ed8" />
      <text x="42" y="82" textAnchor="middle" fontSize="8.4" fontWeight="900" fill="#1d4ed8">RuDP</text>
      <path d="M76 130 L26 130" stroke="#7c3aed" strokeWidth="2.2" />
      <polygon points="29,125 20,130 29,135" fill="#7c3aed" />
      <text x="42" y="122" textAnchor="middle" fontSize="8.4" fontWeight="900" fill="#7c3aed">APG</text>

      <rect x="34" y="176" width="352" height="28" rx="6" fill="#eef6f0" stroke="#b9d6c2" />
      <text x="210" y="194" textAnchor="middle" fontSize="8.6" fontWeight="800" fill="#1e5a40" direction="rtl">
        يرفع البيرينويد تركيز <tspan direction="ltr" unicodeBidi="isolate">CO₂</tspan> إلى <tspan direction="ltr" unicodeBidi="isolate">60 µM</tspan> فينشط تثبيته عبر <tspan direction="ltr" unicodeBidi="isolate">Rubisco</tspan>
      </text>
    </svg>
  );
}

/** 2025-1 ت3 — الوثيقة 2 (ب): آلية تأثير الأدينوزين Ado و Mtb على المستقبل A1R */
export function SchemaAdoA1rMtb2025() {
  return (
    <svg
      viewBox="0 0 420 220"
      className="w-full"
      style={{ direction: 'ltr' }}
      role="img"
      aria-label="آلية تأثير الأدينوزين ومادة الشاي Mtb على المستقبل A1R وقنوات K+ و Ca2+"
    >
      <rect x="0" y="0" width="420" height="220" rx="10" fill="#fbfaf5" />
      <rect x="216" y="10" width="194" height="200" rx="8" fill="#fef2f2" stroke="#fecaca" strokeWidth="1.3" />
      <PanelHeader x={234} y={16} w={158} fill="#b91c1c">وجود الأدينوزين (Ado) فقط</PanelHeader>
      <rect x="228" y="64" width="170" height="10" rx="4" fill="#cbd5e1" />
      <rect x="284" y="52" width="56" height="28" rx="7" fill="#dc2626" />
      <text x="312" y="70" textAnchor="middle" fontSize="8.8" fontWeight="900" fill="#fff">A1R + Ado</text>
      <path d="M296 80 L264 114 M328 80 L360 114" stroke="#991b1b" strokeWidth="2" />
      <rect x="226" y="114" width="76" height="32" rx="6" fill="#fee2e2" stroke="#dc2626" />
      <text x="264" y="128" textAnchor="middle" fontSize="8" fontWeight="900" fill="#991b1b">Go → فتح K⁺</text>
      <text x="264" y="140" textAnchor="middle" fontSize="7.4" fontWeight="700" fill="#7f1d1d" direction="rtl">فرط استقطاب</text>
      <rect x="312" y="114" width="86" height="32" rx="6" fill="#fee2e2" stroke="#dc2626" />
      <text x="355" y="128" textAnchor="middle" fontSize="8" fontWeight="900" fill="#991b1b">Gi → غلق Ca²⁺</text>
      <text x="355" y="140" textAnchor="middle" fontSize="7.4" fontWeight="700" fill="#7f1d1d" direction="rtl">تثبيط إفراز NE</text>
      <rect x="228" y="158" width="170" height="42" rx="6" fill="#ffffff" stroke="#fecaca" />
      <text x="313" y="176" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#991b1b" direction="rtl">
        نقص النورأدرينالين ← خمول ونعاس
      </text>
      <text x="313" y="191" textAnchor="middle" fontSize="8" fontWeight="700" fill="#475569" direction="rtl">
        انخفاض النشاط الكهربائي الدماغي
      </text>

      <rect x="10" y="10" width="194" height="200" rx="8" fill="#eef6f0" stroke="#b9d6c2" strokeWidth="1.3" />
      <PanelHeader x={28} y={16} w={158} fill="#1e5a40">في وجود مادّة الشاي (Mtb)</PanelHeader>
      <rect x="22" y="64" width="170" height="10" rx="4" fill="#cbd5e1" />
      <rect x="78" y="52" width="58" height="28" rx="7" fill="#1e5a40" />
      <text x="107" y="70" textAnchor="middle" fontSize="8.8" fontWeight="900" fill="#fff">A1R + Mtb</text>
      <text x="164" y="54" textAnchor="middle" fontSize="8" fontWeight="900" fill="#dc2626">✕ Ado</text>
      <rect x="24" y="100" width="166" height="44" rx="7" fill="#d7ebde" stroke="#1e5a40" />
      <text x="107" y="118" textAnchor="middle" fontSize="8.4" fontWeight="900" fill="#1e5a40" direction="rtl">
        عدم تفعيل <tspan direction="ltr" unicodeBidi="isolate">Go</tspan> و <tspan direction="ltr" unicodeBidi="isolate">Gi</tspan>
      </text>
      <text x="107" y="134" textAnchor="middle" fontSize="8" fontWeight="800" fill="#065f46" direction="rtl">
        تدفّق <tspan direction="ltr" unicodeBidi="isolate">Ca²⁺</tspan> طبيعي ← إفراز <tspan direction="ltr" unicodeBidi="isolate">NE</tspan>
      </text>
      <rect x="22" y="158" width="170" height="42" rx="6" fill="#ffffff" stroke="#c8dfd0" />
      <text x="107" y="176" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#1e5a40" direction="rtl">
        منافسة <tspan direction="ltr" unicodeBidi="isolate">Mtb</tspan> على <tspan direction="ltr" unicodeBidi="isolate">A1R</tspan>
      </text>
      <text x="107" y="191" textAnchor="middle" fontSize="8" fontWeight="700" fill="#475569" direction="rtl">
        استمرار اليقظة والنشاط العصبي
      </text>
    </svg>
  );
}

/** 2024-1 ت2 — الوثيقة 2 (أ): حالات قناة Na+ الفولطية في 5 مراحل (سليم مقابل صرع) */
export function SchemaCanalNaScn1a2024() {
  const etapes = [
    { n: '1', lbl: 'مغلقة', s: 'مغلقة', m: 'مغلقة', ok: true },
    { n: '2', lbl: 'مفتوحة', s: 'تدفّق Na⁺', m: 'تدفّق Na⁺', ok: true },
    { n: '3', lbl: 'تعطيل جزئي', s: 'إغلاق تدريجي', m: 'إغلاق تدريجي', ok: true },
    { n: '4', lbl: 'بوابة التعطيل', s: 'انغلاق كلّي ✓', m: 'خلل تكامل → Na⁺ ✕', ok: false },
    { n: '5', lbl: 'راحة', s: 'مغلقة', m: 'مغلقة', ok: true },
  ];
  return (
    <svg
      viewBox="0 0 420 215"
      className="w-full"
      style={{ direction: 'ltr' }}
      role="img"
      aria-label="حالات قناة الصوديوم الفولطية Scn1a في خمس مراحل عند السليم والمصاب بالصرع"
    >
      <rect x="0" y="0" width="420" height="215" rx="10" fill="#fbfaf5" />
      <PanelHeader x={60} y={10} w={300} fill="#1e5a40">المراحل الخمس لقناة Na⁺ الفولطية (Scn1a)</PanelHeader>
      {etapes.map((e, i) => {
        const x = 12 + i * 80;
        return (
          <g key={e.n}>
            <rect
              x={x}
              y={40}
              width="74"
              height="126"
              rx="8"
              fill={e.ok ? '#eef6f0' : '#fef2f2'}
              stroke={e.ok ? '#b9d6c2' : '#dc2626'}
              strokeWidth={e.ok ? '1.2' : '2'}
            />
            <circle cx={x + 37} cy={56} r="10" fill={e.ok ? '#1e5a40' : '#dc2626'} />
            <text x={x + 37} y={59.5} textAnchor="middle" fontSize="9" fontWeight="900" fill="#fff">{e.n}</text>
            <text x={x + 37} y={78} textAnchor="middle" fontSize="7.6" fontWeight="900" fill="#334155" direction="rtl">{e.lbl}</text>
            <rect x={x + 5} y={86} width="64" height="32" rx="5" fill="#ffffff" stroke="#cbd5e1" />
            <text x={x + 37} y={98} textAnchor="middle" fontSize="6.8" fontWeight="800" fill="#1e5a40" direction="rtl">سليم</text>
            <text x={x + 37} y={111} textAnchor="middle" fontSize="6.8" fontWeight="700" fill="#065f46" direction="rtl">{e.s}</text>
            <rect x={x + 5} y={124} width="64" height="34" rx="5" fill={e.ok ? '#ffffff' : '#fee2e2'} stroke={e.ok ? '#cbd5e1' : '#dc2626'} />
            <text x={x + 37} y={136} textAnchor="middle" fontSize="6.8" fontWeight="800" fill="#991b1b" direction="rtl">مصاب</text>
            <text x={x + 37} y={149} textAnchor="middle" fontSize="6.6" fontWeight="800" fill="#7f1d1d" direction="rtl">{e.m}</text>
          </g>
        );
      })}
      <rect x="14" y="176" width="392" height="28" rx="6" fill="#fef2f2" stroke="#fecaca" />
      <text x="210" y="194" textAnchor="middle" fontSize="8.4" fontWeight="800" fill="#991b1b" direction="rtl">
        المرحلة <tspan direction="ltr" unicodeBidi="isolate">4</tspan>: عدم تكامل بوابة التعطيل ← استمرار تدفّق <tspan direction="ltr" unicodeBidi="isolate">Na⁺</tspan> ← فرط تواتر كمونات العمل
      </text>
    </svg>
  );
}

/** 2024-1 ت3 — الوثيقة 1 (ب): مصير الخلية الرئوية بعد العامل المسرطن FC */
export function SchemaP53CycleCellulaire2024() {
  return (
    <svg
      viewBox="0 0 420 215"
      className="w-full"
      style={{ direction: 'ltr' }}
      role="img"
      aria-label="مصير الخلية الرئوية بعد التعرّض للعامل المسرطن FC عند غير المدخّن والمدخّن"
    >
      <rect x="0" y="0" width="420" height="215" rx="10" fill="#fbfaf5" />
      <rect x="216" y="10" width="194" height="195" rx="8" fill="#eef6f0" stroke="#b9d6c2" strokeWidth="1.3" />
      <PanelHeader x={234} y={16} w={158} fill="#1e5a40">غير مدخّن (P53 وظيفي)</PanelHeader>
      <rect x="234" y="48" width="158" height="28" rx="6" fill="#ffffff" stroke="#cbd5e1" />
      <text x="313" y="66" textAnchor="middle" fontSize="8.4" fontWeight="800" fill="#334155" direction="rtl">
        عامل مسرطن <tspan direction="ltr" unicodeBidi="isolate">FC</tspan> ← <tspan direction="ltr" unicodeBidi="isolate">ADN</tspan> متضرّر
      </text>
      <path d="M313 76 L313 94" stroke="#1e5a40" strokeWidth="2.2" />
      <rect x="234" y="94" width="158" height="36" rx="6" fill="#d7ebde" stroke="#1e5a40" />
      <text x="313" y="110" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#1e5a40" direction="rtl">
        توقّف الانقسام بفضل <tspan direction="ltr" unicodeBidi="isolate">P53</tspan>
      </text>
      <text x="313" y="123" textAnchor="middle" fontSize="8" fontWeight="700" fill="#065f46" direction="rtl">إصلاح ADN المتضرّر ✓</text>
      <path d="M313 130 L313 148" stroke="#1e5a40" strokeWidth="2.2" />
      <rect x="234" y="148" width="158" height="42" rx="6" fill="#1e5a40" />
      <text x="313" y="167" textAnchor="middle" fontSize="8.8" fontWeight="900" fill="#ffffff" direction="rtl">استئناف انقسام عادي</text>
      <text x="313" y="182" textAnchor="middle" fontSize="8" fontWeight="700" fill="#d1fae5" direction="rtl">نسيج رئوي سليم</text>

      <rect x="10" y="10" width="194" height="195" rx="8" fill="#fef2f2" stroke="#fecaca" strokeWidth="1.3" />
      <PanelHeader x={28} y={16} w={158} fill="#b91c1c">مدخّن (P53 غير وظيفي)</PanelHeader>
      <rect x="28" y="48" width="158" height="28" rx="6" fill="#ffffff" stroke="#fecaca" />
      <text x="107" y="66" textAnchor="middle" fontSize="8.4" fontWeight="800" fill="#7f1d1d" direction="rtl">
        عامل مسرطن <tspan direction="ltr" unicodeBidi="isolate">FC</tspan> ← <tspan direction="ltr" unicodeBidi="isolate">ADN</tspan> متضرّر
      </text>
      <path d="M107 76 L107 94" stroke="#b91c1c" strokeWidth="2.2" />
      <rect x="28" y="94" width="158" height="36" rx="6" fill="#fee2e2" stroke="#dc2626" />
      <text x="107" y="110" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#991b1b" direction="rtl">
        فشل <tspan direction="ltr" unicodeBidi="isolate">P53</tspan> في إيقاف الانقسام
      </text>
      <text x="107" y="123" textAnchor="middle" fontSize="8" fontWeight="700" fill="#7f1d1d" direction="rtl">بقاء ADN غير طبيعي ✕</text>
      <path d="M107 130 L107 148" stroke="#b91c1c" strokeWidth="2.2" />
      <rect x="28" y="148" width="158" height="42" rx="6" fill="#b91c1c" />
      <text x="107" y="167" textAnchor="middle" fontSize="8.8" fontWeight="900" fill="#ffffff" direction="rtl">انقسامات عشوائية متتالية</text>
      <text x="107" y="182" textAnchor="middle" fontSize="8" fontWeight="700" fill="#fee2e2" direction="rtl">ظهور الورم السرطاني</text>
    </svg>
  );
}

/** 2024-1 ت3 — الوثيقة 2 (ج): ارتباط P53 الوظيفي بـ ADN عبر Arg249 مقابل Ser249 */
export function SchemaP53Arg249Adn2024() {
  return (
    <svg
      viewBox="0 0 420 210"
      className="w-full"
      style={{ direction: 'ltr' }}
      role="img"
      aria-label="ارتباط بروتين P53 الوظيفي بـ ADN عبر Arg249 مقابل عدم الارتباط عند الطفرة Ser249"
    >
      <rect x="0" y="0" width="420" height="210" rx="10" fill="#fbfaf5" />
      <rect x="216" y="10" width="194" height="190" rx="8" fill="#eef6f0" stroke="#b9d6c2" strokeWidth="1.3" />
      <PanelHeader x={236} y={16} w={154} fill="#1e5a40">غير مدخّن · Arg249</PanelHeader>
      <rect x="242" y="54" width="142" height="40" rx="12" fill="#d7ebde" stroke="#1e5a40" strokeWidth="2" />
      <text x="313" y="72" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#1e5a40">P53 وظيفي</text>
      <text x="313" y="86" textAnchor="middle" fontSize="8.2" fontWeight="800" fill="#065f46">Arg249 (شحنة +)</text>
      <line x1="313" y1="94" x2="313" y2="122" stroke="#15803d" strokeWidth="3" strokeDasharray="4 2" />
      <text x="352" y="112" textAnchor="middle" fontSize="7.8" fontWeight="900" fill="#15803d" direction="rtl">رابطة كيميائية</text>
      <rect x="234" y="124" width="158" height="26" rx="6" fill="#0f766e" />
      <text x="313" y="141" textAnchor="middle" fontSize="9" fontWeight="900" fill="#ffffff">ADN غير طبيعي</text>
      <text x="313" y="176" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#1e5a40" direction="rtl">ارتباط دقيق ← إصلاح الـ ADN ✓</text>

      <rect x="10" y="10" width="194" height="190" rx="8" fill="#fef2f2" stroke="#fecaca" strokeWidth="1.3" />
      <PanelHeader x={30} y={16} w={154} fill="#b91c1c">مدخّن · Ser249</PanelHeader>
      <rect x="36" y="54" width="142" height="40" rx="12" fill="#fee2e2" stroke="#dc2626" strokeWidth="2" />
      <text x="107" y="72" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#991b1b">P53 طافر</text>
      <text x="107" y="86" textAnchor="middle" fontSize="8.2" fontWeight="800" fill="#7f1d1d">Ser249 (طافر)</text>
      <text x="107" y="114" textAnchor="middle" fontSize="11" fontWeight="900" fill="#dc2626">✕ لا ارتباط</text>
      <rect x="28" y="124" width="158" height="26" rx="6" fill="#64748b" />
      <text x="107" y="141" textAnchor="middle" fontSize="9" fontWeight="900" fill="#ffffff">ADN غير طبيعي</text>
      <text x="107" y="176" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#991b1b" direction="rtl">لا يتشكّل معقّد ← لا إصلاح ✕</text>
    </svg>
  );
}

/** 2024-2 ت2 — الوثيقة 2 (ج): الموقع الفعّال لـ Rubisco في الضوء (RuDP+CO2) وفي الظلام (CA1P) */
export function SchemaRubiscoCa1p2024() {
  return (
    <svg
      viewBox="0 0 420 210"
      className="w-full"
      style={{ direction: 'ltr' }}
      role="img"
      aria-label="الموقع الفعّال لإنزيم Rubisco في الضوء مع RuDP وCO2 وفي الظلام مع المثبّط CA1P"
    >
      <rect x="0" y="0" width="420" height="210" rx="10" fill="#fbfaf5" />
      <rect x="216" y="10" width="194" height="190" rx="8" fill="#eef6f0" stroke="#b9d6c2" strokeWidth="1.3" />
      <PanelHeader x={238} y={16} w={150} fill="#1e5a40">في الضوء · إنزيم نشط</PanelHeader>
      <path d="M242 74 H292 V102 H334 V74 H384 V142 H242 Z" fill="#d7ebde" stroke="#1e5a40" strokeWidth="2.2" />
      <text x="313" y="132" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#1e5a40">Rubisco</text>
      <rect x="296" y="64" width="34" height="32" rx="6" fill="#15803d" />
      <text x="313" y="79" textAnchor="middle" fontSize="8" fontWeight="900" fill="#fff">RuDP</text>
      <text x="313" y="91" textAnchor="middle" fontSize="7.6" fontWeight="800" fill="#d1fae5">+ CO₂</text>
      <text x="313" y="176" textAnchor="middle" fontSize="8.4" fontWeight="800" fill="#1e5a40" direction="rtl">
        تكامل بنيوي ← تثبيت <tspan direction="ltr" unicodeBidi="isolate">CO₂</tspan> (100%)
      </text>

      <rect x="10" y="10" width="194" height="190" rx="8" fill="#fef2f2" stroke="#fecaca" strokeWidth="1.3" />
      <PanelHeader x={32} y={16} w={150} fill="#b91c1c">في الظلام · تثبيط بـ CA1P</PanelHeader>
      <path d="M36 74 H86 V102 H128 V74 H178 V142 H36 Z" fill="#fee2e2" stroke="#b91c1c" strokeWidth="2.2" />
      <text x="107" y="132" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#991b1b">Rubisco</text>
      <rect x="90" y="64" width="34" height="32" rx="6" fill="#dc2626" />
      <text x="107" y="84" textAnchor="middle" fontSize="8.4" fontWeight="900" fill="#fff">CA1P</text>
      <text x="160" y="60" textAnchor="middle" fontSize="7.8" fontWeight="900" fill="#64748b">✕ RuDP</text>
      <text x="107" y="176" textAnchor="middle" fontSize="8.4" fontWeight="800" fill="#991b1b" direction="rtl">
        احتلال الموقع الفعّال ← تثبيط تنافسي
      </text>
    </svg>
  );
}

/** 2024-2 ت3 — الوثيقة 1 (ب): تثبّت وبلعمة المعقّدات في المجموعة 1 مقابل المجموعة 2 */
export function SchemaPhagocytoseSpa2024() {
  return (
    <svg
      viewBox="0 0 420 215"
      className="w-full"
      style={{ direction: 'ltr' }}
      role="img"
      aria-label="تثبّت المعقّدات المناعية وبلعمتها في المجموعة 1 مقابل بقائها حرّة في المجموعة 2"
    >
      <rect x="0" y="0" width="420" height="215" rx="10" fill="#fbfaf5" />
      <rect x="216" y="10" width="194" height="195" rx="8" fill="#eef6f0" stroke="#b9d6c2" strokeWidth="1.3" />
      <PanelHeader x={232} y={16} w={162} fill="#1e5a40">المجموعة 1 (AgCd فقط)</PanelHeader>
      <ellipse cx="313" cy="126" rx="68" ry="30" fill="#d7ebde" stroke="#1e5a40" strokeWidth="2" />
      <text x="313" y="132" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#1e5a40" direction="rtl">خلية بالعة</text>
      <rect x="303" y="88" width="20" height="12" rx="3" fill="#0f766e" />
      <path d="M313 88 V72 M313 72 L301 60 M313 72 L325 60" stroke="#1e5a40" strokeWidth="2.5" fill="none" />
      <circle cx="313" cy="54" r="9" fill="#f59e0b" />
      <text x="313" y="57" textAnchor="middle" fontSize="7" fontWeight="900" fill="#fff">Ag</text>
      <text x="313" y="182" textAnchor="middle" fontSize="8.4" fontWeight="800" fill="#1e5a40" direction="rtl">
        تثبّت على المستقبل ← بلعمة وتحلّل ✓
      </text>

      <rect x="10" y="10" width="194" height="195" rx="8" fill="#fef2f2" stroke="#fecaca" strokeWidth="1.3" />
      <PanelHeader x={26} y={16} w={162} fill="#b91c1c">المجموعة 2 (AgCd + AgSa)</PanelHeader>
      <ellipse cx="107" cy="134" rx="68" ry="26" fill="#fee2e2" stroke="#b91c1c" strokeWidth="2" />
      <text x="107" y="139" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#991b1b" direction="rtl">خلية بالعة</text>
      <rect x="97" y="100" width="20" height="10" rx="3" fill="#991b1b" />
      <path d="M107 78 V62 M107 62 L95 52 M107 62 L119 52" stroke="#b91c1c" strokeWidth="2.5" fill="none" />
      <circle cx="107" cy="48" r="8" fill="#f59e0b" />
      <text x="107" y="94" textAnchor="middle" fontSize="8.8" fontWeight="900" fill="#dc2626">✕ لا تثبّت</text>
      <text x="107" y="182" textAnchor="middle" fontSize="8.4" fontWeight="800" fill="#991b1b" direction="rtl">
        بقاء المعقّدات حرّة ← لا بلعمة ✕
      </text>
    </svg>
  );
}

/** 2024-2 ت3 — الوثيقة 2 (ج): ارتباط SPA بالجزء الثابت Fc للجسم المضاد */
export function SchemaSpaFcBlocage2024() {
  return (
    <svg
      viewBox="0 0 420 210"
      className="w-full"
      style={{ direction: 'ltr' }}
      role="img"
      aria-label="ارتباط بروتين SPA بالجزء الثابت للجسم المضاد ومنع تثبّت المعقّد المناعي على البالعة"
    >
      <rect x="0" y="0" width="420" height="210" rx="10" fill="#fbfaf5" />
      <PanelHeader x={70} y={12} w={280} fill="#b91c1c">آلية منع البلعمة بواسطة بروتين SPA</PanelHeader>
      <path d="M210 112 V78 M210 78 L182 54 M210 78 L238 54" stroke="#1e5a40" strokeWidth="3.5" fill="none" />
      <circle cx="176" cy="48" r="10" fill="#f59e0b" />
      <circle cx="244" cy="48" r="10" fill="#f59e0b" />
      <text x="210" y="48" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#1e5a40">معقّد Ac–Ag</text>
      <rect x="180" y="106" width="60" height="24" rx="8" fill="#dc2626" />
      <text x="210" y="122" textAnchor="middle" fontSize="8.8" fontWeight="900" fill="#fff">SPA + Fc</text>
      <text x="298" y="122" textAnchor="start" fontSize="8.2" fontWeight="800" fill="#991b1b" direction="rtl">
        ارتباط بالجزء الثابت
      </text>
      <path d="M90 156 Q210 142 330 156" stroke="#64748b" strokeWidth="2.5" fill="none" />
      <rect x="196" y="140" width="28" height="14" rx="4" fill="#334155" />
      <text x="210" y="138" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#dc2626">✕</text>
      <text x="210" y="174" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#334155" direction="rtl">
        مستقبل غشاء الخلية البالعة (محجوب)
      </text>
      <text x="210" y="194" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#991b1b" direction="rtl">
        إفلات بكتيريا <tspan direction="ltr" unicodeBidi="isolate">S. aureus</tspan> من البلعمة
      </text>
    </svg>
  );
}

/** 2023-1 ت2 — الوثيقة 3: نمذجة إنزيم Tyr-ARNt سنتيتاز مع ML901 ودونه */
export function SchemaTyrArntMl9012023() {
  return (
    <svg
      viewBox="0 0 420 215"
      className="w-full"
      style={{ direction: 'ltr' }}
      role="img"
      aria-label="نمذجة إنزيم تيروزين ARNt سنتيتاز في غياب وفي وجود دواء ML901"
    >
      <rect x="0" y="0" width="420" height="215" rx="10" fill="#fbfaf5" />
      <rect x="216" y="10" width="194" height="195" rx="8" fill="#eef6f0" stroke="#b9d6c2" strokeWidth="1.3" />
      <PanelHeader x={236} y={16} w={154} fill="#1e5a40">غياب ML901 (تنشيط طبيعي)</PanelHeader>
      <rect x="234" y="48" width="158" height="32" rx="7" fill="#ffffff" stroke="#1e5a40" />
      <text x="313" y="68" textAnchor="middle" fontSize="8.4" fontWeight="900" fill="#1e5a40">Tyr + ATP → AMP–Tyr</text>
      <path d="M313 80 L313 98" stroke="#1e5a40" strokeWidth="2.2" />
      <rect x="234" y="98" width="158" height="32" rx="7" fill="#d7ebde" stroke="#1e5a40" />
      <text x="313" y="118" textAnchor="middle" fontSize="8.4" fontWeight="900" fill="#065f46">+ ARNt(Tyr) ← انفصال AMP</text>
      <path d="M313 130 L313 148" stroke="#1e5a40" strokeWidth="2.2" />
      <rect x="234" y="148" width="158" height="40" rx="7" fill="#1e5a40" />
      <text x="313" y="166" textAnchor="middle" fontSize="8.8" fontWeight="900" fill="#fff">تحرّر Tyr–ARNt ✓</text>
      <text x="313" y="180" textAnchor="middle" fontSize="7.8" fontWeight="700" fill="#d1fae5" direction="rtl">استمرار الترجمة</text>

      <rect x="10" y="10" width="194" height="195" rx="8" fill="#fef2f2" stroke="#fecaca" strokeWidth="1.3" />
      <PanelHeader x={30} y={16} w={154} fill="#b91c1c">وجود دواء ML901</PanelHeader>
      <rect x="28" y="48" width="158" height="32" rx="7" fill="#ffffff" stroke="#dc2626" />
      <text x="107" y="68" textAnchor="middle" fontSize="8.4" fontWeight="900" fill="#991b1b">ML901 يحلّ محلّ AMP</text>
      <path d="M107 80 L107 98" stroke="#dc2626" strokeWidth="2.2" />
      <rect x="28" y="98" width="158" height="32" rx="7" fill="#fee2e2" stroke="#dc2626" />
      <text x="107" y="118" textAnchor="middle" fontSize="8.4" fontWeight="900" fill="#7f1d1d">تشكّل ML901–Tyr ثابت</text>
      <path d="M107 130 L107 148" stroke="#dc2626" strokeWidth="2.2" />
      <rect x="28" y="148" width="158" height="40" rx="7" fill="#b91c1c" />
      <text x="107" y="166" textAnchor="middle" fontSize="8.8" fontWeight="900" fill="#fff">انعدام Tyr–ARNt ✕</text>
      <text x="107" y="180" textAnchor="middle" fontSize="7.8" fontWeight="700" fill="#fee2e2" direction="rtl">توقّف الترجمة وموت الطفيلي</text>
    </svg>
  );
}

/** 2023-1 ت3 — الوثيقة 1 (ب): دور الأروماتاز ومستقبل الأستراديول في التكاثر السرطاني */
export function SchemaAromataseEstradiol2023() {
  return (
    <svg
      viewBox="0 0 420 205"
      className="w-full"
      style={{ direction: 'ltr' }}
      role="img"
      aria-label="رسم تفسيري لدور إنزيم الأروماتاز ومستقبل الأستراديول في تكاثر الخلايا السرطانية"
    >
      <rect x="0" y="0" width="420" height="205" rx="10" fill="#fbfaf5" />
      <PanelHeader x={60} y={10} w={300} fill="#1e5a40">آلية تحفيز تكاثر الخلايا السرطانية بالأستراديول</PanelHeader>
      <rect x="286" y="48" width="114" height="42" rx="8" fill="#fef3c7" stroke="#d97706" strokeWidth="1.5" />
      <text x="343" y="66" textAnchor="middle" fontSize="8.6" fontWeight="900" fill="#92400e" direction="rtl">أندروجينات</text>
      <text x="343" y="80" textAnchor="middle" fontSize="7.8" fontWeight="800" fill="#78350f" direction="rtl">إنزيم الأروماتاز</text>
      <path d="M286 69 L252 69" stroke="#1e5a40" strokeWidth="2.4" />
      <polygon points="256,64 246,69 256,74" fill="#1e5a40" />

      <rect x="150" y="48" width="96" height="42" rx="8" fill="#d7ebde" stroke="#1e5a40" strokeWidth="1.6" />
      <text x="198" y="66" textAnchor="middle" fontSize="8.8" fontWeight="900" fill="#1e5a40" direction="rtl">أستراديول</text>
      <text x="198" y="80" textAnchor="middle" fontSize="7.6" fontWeight="700" fill="#065f46" direction="rtl">تثبّت على المستقبل</text>
      <path d="M150 69 L116 69" stroke="#b91c1c" strokeWidth="2.4" />
      <polygon points="120,64 110,69 120,74" fill="#b91c1c" />

      <rect x="18" y="48" width="92" height="42" rx="8" fill="#fee2e2" stroke="#dc2626" strokeWidth="1.6" />
      <text x="64" y="66" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#991b1b" direction="rtl">معقّد في الهيولى</text>
      <text x="64" y="80" textAnchor="middle" fontSize="7.6" fontWeight="800" fill="#7f1d1d" direction="rtl">تكاثر سريع</text>

      <rect x="24" y="116" width="372" height="70" rx="8" fill="#ffffff" stroke="#e2e8f0" />
      <text x="210" y="138" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#1e5a40" direction="rtl">
        1) يحوّل الأروماتاز الأندروجينات إلى أستراديول
      </text>
      <text x="210" y="156" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#334155" direction="rtl">
        2) يتثبّت الأستراديول على مستقبله الغشائي وينفذ المعقّد للهيولى
      </text>
      <text x="210" y="174" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#b91c1c" direction="rtl">
        3) يحفّز المعقّد الانقسام السريع للخلايا السرطانية
      </text>
    </svg>
  );
}

/** 2023-1 ت3 — الوثيقة 2: التثبّت المزدوج للكيرستين Qrt على الأروماتاز ومستقبل الأستراديول */
export function SchemaQuercetineAromatase2023() {
  return (
    <svg
      viewBox="0 0 420 205"
      className="w-full"
      style={{ direction: 'ltr' }}
      role="img"
      aria-label="التكامل البنيوي للكيرستين Qrt مع الموقع الفعّال للأروماتاز ومستقبل الأستراديول"
    >
      <rect x="0" y="0" width="420" height="205" rx="10" fill="#fbfaf5" />
      <rect x="216" y="10" width="194" height="185" rx="8" fill="#eef6f0" stroke="#b9d6c2" strokeWidth="1.3" />
      <PanelHeader x={232} y={16} w={162} fill="#1e5a40">الموقع الفعّال للأروماتاز</PanelHeader>
      <path d="M242 74 H292 V102 H334 V74 H384 V134 H242 Z" fill="#d7ebde" stroke="#1e5a40" strokeWidth="2" />
      <rect x="296" y="64" width="34" height="32" rx="6" fill="#d97706" />
      <text x="313" y="84" textAnchor="middle" fontSize="9" fontWeight="900" fill="#fff">Qrt</text>
      <text x="313" y="160" textAnchor="middle" fontSize="8.3" fontWeight="800" fill="#1e5a40" direction="rtl">
        تكامل مع جزء من الموقع الفعّال
      </text>
      <text x="313" y="176" textAnchor="middle" fontSize="8" fontWeight="700" fill="#475569" direction="rtl">
        تثبيط تركيب الأستراديول
      </text>

      <rect x="10" y="10" width="194" height="185" rx="8" fill="#eef6f0" stroke="#b9d6c2" strokeWidth="1.3" />
      <PanelHeader x={26} y={16} w={162} fill="#0f766e">مستقبل الأستراديول</PanelHeader>
      <path d="M36 74 H86 V102 H128 V74 H178 V134 H36 Z" fill="#ccfbf1" stroke="#0f766e" strokeWidth="2" />
      <rect x="90" y="64" width="34" height="32" rx="6" fill="#d97706" />
      <text x="107" y="84" textAnchor="middle" fontSize="9" fontWeight="900" fill="#fff">Qrt</text>
      <text x="107" y="160" textAnchor="middle" fontSize="8.3" fontWeight="800" fill="#0f766e" direction="rtl">
        تكامل مع موقع تثبيت الأستراديول
      </text>
      <text x="107" y="176" textAnchor="middle" fontSize="8" fontWeight="700" fill="#475569" direction="rtl">
        منع نفاذ الإشارة وتباطؤ الورم
      </text>
    </svg>
  );
}

/** 2023-2 ت2 — الوثيقة 1 (أ): غشاء LTc مقابل غشاء الخلية المصابة وثقوب البرفورين */
export function SchemaPerforineLtcMembrane2023() {
  return (
    <svg
      viewBox="0 0 420 210"
      className="w-full"
      style={{ direction: 'ltr' }}
      role="img"
      aria-label="مقارنة البنية الجزيئية لغشاء LTc الغني بالكوليسترول وغشاء الخلية المصابة المثقوب بالبرفورين"
    >
      <rect x="0" y="0" width="420" height="210" rx="10" fill="#fbfaf5" />
      <rect x="216" y="10" width="194" height="190" rx="8" fill="#eef6f0" stroke="#b9d6c2" strokeWidth="1.3" />
      <PanelHeader x={244} y={16} w={138} fill="#1e5a40">غشاء اللمفاوية LTc</PanelHeader>
      <rect x="230" y="84" width="166" height="30" rx="6" fill="#d7ebde" stroke="#1e5a40" strokeWidth="1.8" />
      {[246, 272, 298, 324, 350, 376].map((cx) => (
        <rect key={cx} x={cx - 4} y="88" width="8" height="22" rx="3" fill="#d97706" />
      ))}
      <text x="313" y="68" textAnchor="middle" fontSize="8.4" fontWeight="900" fill="#1e5a40" direction="rtl">
        برفورين مبعثر (لا ينغرس)
      </text>
      <text x="313" y="142" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#92400e" direction="rtl">
        كوليسترول <tspan direction="ltr" unicodeBidi="isolate">30%</tspan> + <tspan direction="ltr" unicodeBidi="isolate">SM 28%</tspan>
      </text>
      <text x="313" y="164" textAnchor="middle" fontSize="8.2" fontWeight="700" fill="#1e5a40" direction="rtl">
        ميوعة منخفضة ← مقاومة للتحلّل ✓
      </text>

      <rect x="10" y="10" width="194" height="190" rx="8" fill="#fef2f2" stroke="#fecaca" strokeWidth="1.3" />
      <PanelHeader x={32} y={16} w={150} fill="#b91c1c">غشاء الخلية المصابة</PanelHeader>
      <rect x="24" y="84" width="58" height="30" rx="5" fill="#fee2e2" stroke="#b91c1c" strokeWidth="1.6" />
      <rect x="132" y="84" width="58" height="30" rx="5" fill="#fee2e2" stroke="#b91c1c" strokeWidth="1.6" />
      <rect x="86" y="72" width="42" height="54" rx="8" fill="#dc2626" />
      <text x="107" y="102" textAnchor="middle" fontSize="8" fontWeight="900" fill="#fff" direction="rtl">ثقب</text>
      <text x="107" y="62" textAnchor="middle" fontSize="8.4" fontWeight="900" fill="#b91c1c" direction="rtl">
        انغراس قنوات البرفورين
      </text>
      <text x="107" y="146" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#991b1b" direction="rtl">
        <tspan direction="ltr" unicodeBidi="isolate">PC 25%</tspan> · كوليسترول أقلّ (<tspan direction="ltr" unicodeBidi="isolate">15%</tspan>)
      </text>
      <text x="107" y="168" textAnchor="middle" fontSize="8.2" fontWeight="700" fill="#7f1d1d" direction="rtl">
        ميوعة مرتفعة ← صدمة حلولية وتحلّل ✕
      </text>
    </svg>
  );
}

/** 2023-2 ت3 — الوثيقة 2 (ج): آلية انتقال e- من PSII إلى T1 وتثبيطها بـ DCMU */
export function SchemaPsiiDcmu2023() {
  return (
    <svg
      viewBox="0 0 420 215"
      className="w-full"
      style={{ direction: 'ltr' }}
      role="img"
      aria-label="انتقال الإلكترونات من PSII إلى الناقل T1 في غياب وفي وجود مبيد الأعشاب DCMU"
    >
      <rect x="0" y="0" width="420" height="215" rx="10" fill="#fbfaf5" />
      <rect x="216" y="10" width="194" height="195" rx="8" fill="#eef6f0" stroke="#b9d6c2" strokeWidth="1.3" />
      <PanelHeader x={238} y={16} w={150} fill="#1e5a40">غياب مبيد DCMU</PanelHeader>
      <rect x="234" y="62" width="54" height="36" rx="8" fill="#15803d" />
      <text x="261" y="84" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#fff">PSII*</text>
      <path d="M288 80 L330 80" stroke="#1e5a40" strokeWidth="2.4" />
      <polygon points="326,75 336,80 326,85" fill="#1e5a40" />
      <text x="310" y="72" textAnchor="middle" fontSize="8" fontWeight="900" fill="#1e5a40">2e⁻</text>
      <circle cx="362" cy="80" r="22" fill="#d7ebde" stroke="#1e5a40" strokeWidth="1.8" />
      <text x="362" y="84" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#1e5a40">T1</text>
      <text x="313" y="124" textAnchor="middle" fontSize="8.2" fontWeight="800" fill="#065f46">T1 + 2e⁻ + 2H⁺ → T1H₂</text>
      <rect x="228" y="142" width="170" height="50" rx="6" fill="#ffffff" stroke="#c8dfd0" />
      <text x="313" y="161" textAnchor="middle" fontSize="8.3" fontWeight="800" fill="#1e5a40" direction="rtl">
        أكسدة الماء تسترجع إلكترونات <tspan direction="ltr" unicodeBidi="isolate">PSII</tspan>
      </text>
      <text x="313" y="179" textAnchor="middle" fontSize="8" fontWeight="700" fill="#475569" direction="rtl">
        طرح <tspan direction="ltr" unicodeBidi="isolate">O₂</tspan> + ضخّ <tspan direction="ltr" unicodeBidi="isolate">H⁺</tspan> مستمرّ ✓
      </text>

      <rect x="10" y="10" width="194" height="195" rx="8" fill="#fef2f2" stroke="#fecaca" strokeWidth="1.3" />
      <PanelHeader x={32} y={16} w={150} fill="#b91c1c">وجود مبيد DCMU</PanelHeader>
      <rect x="26" y="62" width="54" height="36" rx="8" fill="#15803d" />
      <text x="53" y="84" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#fff">PSII</text>
      <rect x="76" y="68" width="44" height="24" rx="6" fill="#dc2626" />
      <text x="98" y="84" textAnchor="middle" fontSize="8.4" fontWeight="900" fill="#fff">DCMU</text>
      <text x="132" y="84" textAnchor="middle" fontSize="11" fontWeight="900" fill="#dc2626">✕</text>
      <circle cx="166" cy="80" r="20" fill="#e2e8f0" stroke="#64748b" strokeWidth="1.6" />
      <text x="166" y="84" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#475569">T1</text>
      <rect x="22" y="142" width="170" height="50" rx="6" fill="#ffffff" stroke="#fecaca" />
      <text x="107" y="161" textAnchor="middle" fontSize="8.3" fontWeight="800" fill="#991b1b" direction="rtl">
        تثبّت <tspan direction="ltr" unicodeBidi="isolate">DCMU</tspan> على <tspan direction="ltr" unicodeBidi="isolate">PSII</tspan> يمنع <tspan direction="ltr" unicodeBidi="isolate">2e⁻</tspan>
      </text>
      <text x="107" y="179" textAnchor="middle" fontSize="8" fontWeight="700" fill="#7f1d1d" direction="rtl">
        توقّف <tspan direction="ltr" unicodeBidi="isolate">O₂</tspan> وإرجاع <tspan direction="ltr" unicodeBidi="isolate">DCPIP</tspan> ✕
      </text>
    </svg>
  );
}
