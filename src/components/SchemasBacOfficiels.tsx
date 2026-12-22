// رسوم تخطيطية أصلية عالية التباين لمواضيع البكالوريا الرسمية (2024–2026).
// كلّ رسم SVG يعمل دون اتّصال، بعرض متجاوب 390px، وبمعزولية اتّجاه <tspan direction="ltr"> للرموز العلمية،
// دون كشف الإجابات المطلوبة في التعليمة (الرموز A..D' أو الأرقام 1..6 تبقى كما في ورقة الامتحان).

import {
  SchemaZPsiiD12026,
  SchemaAbetaSangCerveau2026,
  SchemaPyrenoideDiatomee2025,
  SchemaFluxPyrenoideCo22025,
  SchemaAdoA1rMtb2025,
  SchemaCanalNaScn1a2024,
  SchemaP53CycleCellulaire2024,
  SchemaP53Arg249Adn2024,
  SchemaRubiscoCa1p2024,
  SchemaPhagocytoseSpa2024,
  SchemaSpaFcBlocage2024,
  SchemaTyrArntMl9012023,
  SchemaAromataseEstradiol2023,
  SchemaQuercetineAromatase2023,
  SchemaPerforineLtcMembrane2023,
  SchemaPsiiDcmu2023,
} from './SchemasBacOfficielsSuite';

export function SchemaAlbumine2026() {
  return (
    <svg
      viewBox="0 0 420 226"
      className="w-full"
      style={{ direction: 'ltr' }}
      role="img"
      aria-label="بنية بروتين الألبومين السليم بـ 17 جسرًا ثنائي الكبريت والسيستئين Cys34 وتأثير جذور الهيدروكسيل الحرة عليه مما يسبّب الوذمة"
    >
      <rect x="0" y="0" width="420" height="226" rx="10" fill="#fbfaf5" />

      {/* الحالة الطبيعية (يمينًا وفق القراءة العربية) */}
      <rect x="218" y="10" width="192" height="206" rx="8" fill="#eef6f0" stroke="#b9d6c2" strokeWidth="1.3" />
      <rect x="256" y="16" width="116" height="21" rx="6" fill="#1e5a40" />
      <text x="314" y="30" textAnchor="middle" fontSize="10" fontWeight="800" fill="#ffffff" direction="rtl">
        ألبومين طبيعي وظيفي
      </text>

      {/* سلسلة مطويّة ثلاثية الأبعاد */}
      <path
        d="M244 82 C252 48, 304 46, 314 76 C324 106, 376 58, 386 92 C394 120, 356 146, 314 134 C272 122, 236 122, 244 82 Z"
        fill="#d7ebde"
        stroke="#1e5a40"
        strokeWidth="2.4"
      />
      {/* جسور ثنائية الكبريت S-S */}
      <line x1="274" y1="68" x2="294" y2="116" stroke="#b45309" strokeWidth="2.2" />
      <line x1="336" y1="74" x2="352" y2="124" stroke="#b45309" strokeWidth="2.2" />
      <line x1="304" y1="90" x2="342" y2="96" stroke="#b45309" strokeWidth="2.2" />
      <rect x="266" y="138" width="96" height="19" rx="5" fill="#fef3c7" stroke="#d97706" strokeWidth="1" />
      <text x="314" y="151" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#92400e" direction="rtl">
        <tspan direction="ltr" unicodeBidi="isolate">17</tspan> جسر <tspan direction="ltr" unicodeBidi="isolate">S–S</tspan>
      </text>

      {/* Cys34 حرّ */}
      <circle cx="378" cy="118" r="14" fill="#0f766e" stroke="#115e59" strokeWidth="1.5" />
      <text x="378" y="121.5" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#ffffff">Cys34</text>

      {/* وظيفة امتصاص الماء */}
      <rect x="228" y="168" width="172" height="38" rx="6" fill="#ffffff" stroke="#c8dfd0" strokeWidth="1" />
      <text x="314" y="183" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#1e5a40" direction="rtl">
        بنية فراغية مستقرة + <tspan direction="ltr" unicodeBidi="isolate">Cys34</tspan> حرّ
      </text>
      <text x="314" y="198" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#334155" direction="rtl">
        امتصاص الماء من الأنسجة (نسيج سليم)
      </text>

      {/* سهم التحوّل بتأثير جذور الهيدروكسيل */}
      <g>
        <path d="M214 108 L194 108" stroke="#dc2626" strokeWidth="2.6" />
        <polygon points="196,102 186,108 196,114" fill="#dc2626" />
        <rect x="179" y="64" width="60" height="30" rx="6" fill="#fef2f2" stroke="#dc2626" strokeWidth="1.3" />
        <text x="209" y="77" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#b91c1c">•OH</text>
        <text x="209" y="89" textAnchor="middle" fontSize="7.5" fontWeight="800" fill="#b91c1c" direction="rtl">
          جذور حرّة
        </text>
      </g>

      {/* الحالة المرضية (يسارًا) */}
      <rect x="10" y="10" width="172" height="206" rx="8" fill="#fef2f2" stroke="#fecaca" strokeWidth="1.3" />
      <rect x="34" y="16" width="124" height="21" rx="6" fill="#b91c1c" />
      <text x="96" y="30" textAnchor="middle" fontSize="10" fontWeight="800" fill="#ffffff" direction="rtl">
        ألبومين متلف (وذمة)
      </text>

      {/* سلسلة مفرودة/متغيّرة البنية */}
      <path
        d="M24 94 Q46 58, 72 86 T118 76 T166 102"
        fill="none"
        stroke="#b91c1c"
        strokeWidth="2.6"
        strokeDasharray="6 3"
      />
      {/* كسر الجسور */}
      <text x="72" y="68" textAnchor="middle" fontSize="9" fontWeight="900" fill="#dc2626">✕ S–S</text>
      <text x="128" y="58" textAnchor="middle" fontSize="9" fontWeight="900" fill="#dc2626">✕ S–S</text>

      {/* تحوّل Cys34 إلى Ala */}
      <rect x="44" y="114" width="104" height="22" rx="6" fill="#fee2e2" stroke="#dc2626" strokeWidth="1.2" />
      <text x="96" y="128" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#991b1b">
        Cys34 → Ala
      </text>

      <rect x="20" y="150" width="152" height="56" rx="6" fill="#ffffff" stroke="#fecaca" strokeWidth="1" />
      <text x="96" y="166" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#991b1b" direction="rtl">
        كسر الجسور وتغيّر البنية الفراغية
      </text>
      <text x="96" y="181" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#475569" direction="rtl">
        فقدان امتصاص الماء ← تراكمه
      </text>
      <text x="96" y="197" textAnchor="middle" fontSize="9" fontWeight="900" fill="#b91c1c" direction="rtl">
        ظهور الوذمة (<tspan direction="ltr" unicodeBidi="isolate">Edema</tspan>)
      </text>
    </svg>
  );
}

export function SchemaSirt1P532026() {
  return (
    <svg
      viewBox="0 0 420 210"
      className="w-full"
      style={{ direction: 'ltr' }}
      role="img"
      aria-label="الشكل ب: دور إنزيم SIRT1 في نزع الأستيل عن P53A لحماية ADN مقارنة بحالة وجود مثبط"
    >
      <rect x="0" y="0" width="420" height="210" rx="10" fill="#fbfaf5" />

      {/* المسار العلوي: في غياب المثبط */}
      <rect x="10" y="12" width="400" height="86" rx="8" fill="#eef6f0" stroke="#c8dfd0" strokeWidth="1.2" />
      <text x="398" y="29" textAnchor="end" fontSize="9.2" fontWeight="800" fill="#1e5a40" direction="rtl">
        في وجود <tspan direction="ltr" unicodeBidi="isolate">SIRT1 + NAD⁺</tspan>
      </text>

      <rect x="304" y="40" width="90" height="44" rx="8" fill="#ffffff" stroke="#1e5a40" strokeWidth="1.5" />
      <text x="349" y="59" textAnchor="middle" fontSize="10" fontWeight="900" fill="#1e5a40">P53A</text>
      <text x="349" y="74" textAnchor="middle" fontSize="8" fontWeight="700" fill="#475569" direction="rtl">
        مؤستل (<tspan direction="ltr" unicodeBidi="isolate">Ac</tspan>)
      </text>

      <path d="M300 62 L248 62" stroke="#1e5a40" strokeWidth="2.2" />
      <polygon points="252,57 242,62 252,67" fill="#1e5a40" />
      <text x="274" y="54" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#0f766e">SIRT1</text>
      <text x="274" y="76" textAnchor="middle" fontSize="7.8" fontWeight="700" fill="#475569" direction="rtl">
        نزع الأستيل
      </text>

      <rect x="150" y="40" width="88" height="44" rx="8" fill="#d7ebde" stroke="#1e5a40" strokeWidth="1.5" />
      <text x="194" y="59" textAnchor="middle" fontSize="10" fontWeight="900" fill="#14532d">P53 نشط</text>
      <text x="194" y="74" textAnchor="middle" fontSize="8" fontWeight="700" fill="#1e5a40" direction="rtl">
        منزوع الأستيل
      </text>

      <path d="M146 62 L116 62" stroke="#1e5a40" strokeWidth="2.2" />
      <polygon points="120,57 110,62 120,67" fill="#1e5a40" />

      <rect x="18" y="40" width="88" height="44" rx="8" fill="#1e5a40" />
      <text x="62" y="58" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#ffffff" direction="rtl">
        حماية <tspan direction="ltr" unicodeBidi="isolate">ADN</tspan>
      </text>
      <text x="62" y="74" textAnchor="middle" fontSize="8.2" fontWeight="700" fill="#dcfce7" direction="rtl">
        استمرار حياة الخلية
      </text>

      {/* المسار السفلي: وجود عوامل مثبّطة */}
      <rect x="10" y="110" width="400" height="88" rx="8" fill="#fef2f2" stroke="#fecaca" strokeWidth="1.2" />
      <text x="398" y="128" textAnchor="end" fontSize="9.2" fontWeight="800" fill="#b91c1c" direction="rtl">
        في وجود عوامل مثبّطة لـ <tspan direction="ltr" unicodeBidi="isolate">SIRT1</tspan>
      </text>

      <rect x="304" y="138" width="90" height="44" rx="8" fill="#ffffff" stroke="#dc2626" strokeWidth="1.5" />
      <text x="349" y="157" textAnchor="middle" fontSize="10" fontWeight="900" fill="#b91c1c">P53A</text>
      <text x="349" y="172" textAnchor="middle" fontSize="8" fontWeight="700" fill="#64748b" direction="rtl">
        يبقى مؤستلًا
      </text>

      <path d="M300 160 L248 160" stroke="#dc2626" strokeWidth="2" strokeDasharray="4 3" />
      <text x="274" y="154" textAnchor="middle" fontSize="11" fontWeight="900" fill="#dc2626">✕</text>
      <text x="274" y="176" textAnchor="middle" fontSize="7.8" fontWeight="800" fill="#b91c1c" direction="rtl">
        لا نزع أستيل
      </text>

      <rect x="148" y="138" width="92" height="44" rx="8" fill="#fee2e2" stroke="#dc2626" strokeWidth="1.4" />
      <text x="194" y="158" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#991b1b" direction="rtl">
        تلف وتخريب <tspan direction="ltr" unicodeBidi="isolate">ADN</tspan>
      </text>
      <text x="194" y="173" textAnchor="middle" fontSize="7.8" fontWeight="700" fill="#991b1b" direction="rtl">
        غياب الحماية
      </text>

      <path d="M144 160 L114 160" stroke="#dc2626" strokeWidth="2.2" />
      <polygon points="118,155 108,160 118,165" fill="#dc2626" />

      <rect x="18" y="138" width="88" height="44" rx="8" fill="#b91c1c" />
      <text x="62" y="164" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#ffffff" direction="rtl">
        موت الخلية
      </text>
    </svg>
  );
}

export function SchemaSirt1Rsv2026() {
  return (
    <svg
      viewBox="0 0 420 200"
      className="w-full"
      style={{ direction: 'ltr' }}
      role="img"
      aria-label="نمذجة إنزيم SIRT1 بجزأيه NTD وCD في غياب الركيزة ومع P53A ومع P53A والريسفيراترول RSV"
    >
      <rect x="0" y="0" width="420" height="200" rx="10" fill="#fbfaf5" />

      {/* 1: غياب الركيزة */}
      <g>
        <rect x="284" y="12" width="126" height="176" rx="8" fill="#ffffff" stroke="#d6dfd8" strokeWidth="1.3" />
        <text x="347" y="30" textAnchor="middle" fontSize="9" fontWeight="800" fill="#334155" direction="rtl">
          1. غياب الركيزة
        </text>
        <ellipse cx="322" cy="74" rx="24" ry="16" fill="#d9e8dc" stroke="#2f5d47" strokeWidth="1.6" />
        <text x="322" y="77" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#1e5a40">NTD</text>
        <text x="322" y="99" textAnchor="middle" fontSize="7.8" fontWeight="700" fill="#475569">Glu214</text>

        <line x1="347" y1="88" x2="347" y2="122" stroke="#94a3b8" strokeWidth="1.4" strokeDasharray="3 2" />
        <text x="378" y="109" textAnchor="middle" fontSize="7.6" fontWeight="700" fill="#64748b" direction="rtl">
          مسافة كبيرة
        </text>

        <ellipse cx="347" cy="144" rx="34" ry="18" fill="#eef6f0" stroke="#2f5d47" strokeWidth="1.6" />
        <text x="347" y="143" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#1e5a40">CD</text>
        <text x="347" y="155" textAnchor="middle" fontSize="7.8" fontWeight="700" fill="#475569">Lys304</text>
      </g>

      {/* 2: مع الركيزة P53A */}
      <g>
        <rect x="148" y="12" width="126" height="176" rx="8" fill="#ffffff" stroke="#b9d6c2" strokeWidth="1.3" />
        <text x="211" y="30" textAnchor="middle" fontSize="9" fontWeight="800" fill="#1e5a40" direction="rtl">
          2. مع <tspan direction="ltr" unicodeBidi="isolate">P53A</tspan>
        </text>
        <ellipse cx="196" cy="84" rx="24" ry="15" fill="#d9e8dc" stroke="#2f5d47" strokeWidth="1.6" />
        <text x="196" y="87" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#1e5a40">NTD</text>
        <rect x="204" y="102" width="44" height="18" rx="5" fill="#fef3c7" stroke="#d97706" strokeWidth="1.3" />
        <text x="226" y="114" textAnchor="middle" fontSize="8" fontWeight="800" fill="#92400e">P53A</text>
        <ellipse cx="211" cy="140" rx="34" ry="18" fill="#eef6f0" stroke="#2f5d47" strokeWidth="1.6" />
        <text x="211" y="142" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#1e5a40">CD (Lys304)</text>
        <text x="211" y="176" textAnchor="middle" fontSize="8" fontWeight="700" fill="#1e5a40" direction="rtl">
          تقارب متوسط
        </text>
      </g>

      {/* 3: مع P53A + RSV */}
      <g>
        <rect x="10" y="12" width="128" height="176" rx="8" fill="#eef6f0" stroke="#1e5a40" strokeWidth="1.6" />
        <text x="74" y="30" textAnchor="middle" fontSize="9" fontWeight="900" fill="#14532d" direction="rtl">
          3. مع <tspan direction="ltr" unicodeBidi="isolate">P53A + RSV</tspan>
        </text>
        <ellipse cx="64" cy="92" rx="24" ry="15" fill="#1e5a40" />
        <text x="64" y="95" textAnchor="middle" fontSize="8.2" fontWeight="800" fill="#ffffff">NTD</text>
        <circle cx="94" cy="106" r="12" fill="#0f766e" />
        <text x="94" y="109" textAnchor="middle" fontSize="7.5" fontWeight="800" fill="#ffffff">RSV</text>
        <rect x="46" y="108" width="40" height="16" rx="4" fill="#fde68a" stroke="#b45309" strokeWidth="1.3" />
        <text x="66" y="119" textAnchor="middle" fontSize="7.8" fontWeight="800" fill="#78350f">P53A</text>
        <ellipse cx="74" cy="140" rx="34" ry="17" fill="#2f6f51" />
        <text x="74" y="143" textAnchor="middle" fontSize="8.2" fontWeight="800" fill="#ffffff">CD (Lys304)</text>
        <text x="74" y="176" textAnchor="middle" fontSize="8.2" fontWeight="800" fill="#14532d" direction="rtl">
          تقارب شديد (تكامل محفَّز)
        </text>
      </g>
    </svg>
  );
}

export function SchemaAtrazinePsii2026() {
  return (
    <svg
      viewBox="0 0 420 218"
      className="w-full"
      style={{ direction: 'ltr' }}
      role="img"
      aria-label="الوثيقة 2: تأثير الأترازين على موقع QB في البروتين D1 عند الشوفان والذرة والزنجبيل الأرقطي"
    >
      <rect x="0" y="0" width="420" height="218" rx="10" fill="#fbfaf5" />

      {/* (أ) الشوفان والسمردة — حسّاس */}
      <g>
        <rect x="284" y="10" width="126" height="198" rx="8" fill="#fef2f2" stroke="#fecaca" strokeWidth="1.3" />
        <text x="347" y="28" textAnchor="middle" fontSize="9" fontWeight="800" fill="#991b1b" direction="rtl">
          (أ) الشوفان (حسّاس)
        </text>
        <rect x="302" y="42" width="90" height="58" rx="10" fill="#ffffff" stroke="#b91c1c" strokeWidth="1.6" />
        <text x="347" y="58" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#334155">D1 · Ser264</text>
        <rect x="319" y="66" width="56" height="24" rx="6" fill="#dc2626" />
        <text x="347" y="81" textAnchor="middle" fontSize="9" fontWeight="900" fill="#ffffff">Atz</text>

        <circle cx="347" cy="124" r="14" fill="#e2e8f0" stroke="#64748b" strokeWidth="1.4" strokeDasharray="3 2" />
        <text x="347" y="127" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#475569">QB ✕</text>

        <text x="347" y="160" textAnchor="middle" fontSize="8.2" fontWeight="800" fill="#991b1b" direction="rtl">
          تثبّت <tspan direction="ltr" unicodeBidi="isolate">Atz</tspan> مكان <tspan direction="ltr" unicodeBidi="isolate">QB</tspan>
        </text>
        <text x="347" y="176" textAnchor="middle" fontSize="8" fontWeight="700" fill="#7f1d1d" direction="rtl">
          توقّف نقل <tspan direction="ltr" unicodeBidi="isolate">e⁻</tspan> ← موت
        </text>
      </g>

      {/* (ب) الذرة — مقاومة بإنزيم GST */}
      <g>
        <rect x="147" y="10" width="126" height="198" rx="8" fill="#eef6f0" stroke="#b9d6c2" strokeWidth="1.3" />
        <text x="210" y="28" textAnchor="middle" fontSize="9" fontWeight="800" fill="#1e5a40" direction="rtl">
          (ب) الذرة (مقاومة)
        </text>
        <rect x="160" y="42" width="100" height="36" rx="7" fill="#fef3c7" stroke="#d97706" strokeWidth="1.3" />
        <text x="210" y="57" textAnchor="middle" fontSize="8.2" fontWeight="800" fill="#92400e">Atz + GSH</text>
        <text x="210" y="71" textAnchor="middle" fontSize="7.8" fontWeight="800" fill="#b45309" direction="rtl">
          إنزيم <tspan direction="ltr" unicodeBidi="isolate">GST</tspan> ← معقّد خامل
        </text>

        <rect x="165" y="92" width="90" height="52" rx="10" fill="#ffffff" stroke="#1e5a40" strokeWidth="1.6" />
        <text x="210" y="108" textAnchor="middle" fontSize="8.2" fontWeight="800" fill="#334155">D1 · Ser264</text>
        <rect x="184" y="114" width="52" height="22" rx="6" fill="#1e5a40" />
        <text x="210" y="128" textAnchor="middle" fontSize="9" fontWeight="900" fill="#ffffff">QB ✓</text>

        <text x="210" y="164" textAnchor="middle" fontSize="8.2" fontWeight="800" fill="#1e5a40" direction="rtl">
          إبطال مفعول <tspan direction="ltr" unicodeBidi="isolate">Atz</tspan>
        </text>
        <text x="210" y="180" textAnchor="middle" fontSize="8" fontWeight="700" fill="#14532d" direction="rtl">
          استمرار نقل <tspan direction="ltr" unicodeBidi="isolate">e⁻</tspan>
        </text>
      </g>

      {/* (ج) الزنجبيل الأرقطي — طفرة Thr264 */}
      <g>
        <rect x="10" y="10" width="126" height="198" rx="8" fill="#eef6f0" stroke="#0f766e" strokeWidth="1.4" />
        <text x="73" y="28" textAnchor="middle" fontSize="9" fontWeight="800" fill="#0f766e" direction="rtl">
          (ج) الزنجبيل الأرقطي
        </text>
        <rect x="28" y="42" width="90" height="58" rx="10" fill="#ffffff" stroke="#0f766e" strokeWidth="1.6" />
        <text x="73" y="58" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#0f766e">D1 · Thr264</text>
        <rect x="47" y="66" width="52" height="24" rx="6" fill="#0f766e" />
        <text x="73" y="81" textAnchor="middle" fontSize="9" fontWeight="900" fill="#ffffff">QB ✓</text>

        <rect x="44" y="112" width="58" height="22" rx="6" fill="#fee2e2" stroke="#dc2626" strokeWidth="1.2" strokeDasharray="3 2" />
        <text x="73" y="126" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#b91c1c">Atz ✕</text>

        <text x="73" y="160" textAnchor="middle" fontSize="8.2" fontWeight="800" fill="#0f766e" direction="rtl">
          طافر (<tspan direction="ltr" unicodeBidi="isolate">Ser→Thr</tspan>)
        </text>
        <text x="73" y="176" textAnchor="middle" fontSize="8" fontWeight="700" fill="#134e4a" direction="rtl">
          لا يرتبط <tspan direction="ltr" unicodeBidi="isolate">Atz</tspan> ← مقاومة
        </text>
      </g>
    </svg>
  );
}

export function SchemaAsic1aPctx12026() {
  return (
    <svg
      viewBox="0 0 420 206"
      className="w-full"
      style={{ direction: 'ltr' }}
      role="img"
      aria-label="الوثيقة 2 (ج): نمذجة الجيب الحمضي لقناة ASIC1a عند pH 7.4 وpH 6 وبوجود سم العنكبوت PcTx1"
    >
      <rect x="0" y="0" width="420" height="206" rx="10" fill="#fbfaf5" />

      {/* 1. pH 7.4 */}
      <g>
        <rect x="284" y="10" width="126" height="186" rx="8" fill="#eef6f0" stroke="#b9d6c2" strokeWidth="1.3" />
        <text x="347" y="28" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#1e5a40">pH = 7.4</text>
        <rect x="304" y="54" width="38" height="66" rx="8" fill="#1e5a40" />
        <rect x="352" y="54" width="38" height="66" rx="8" fill="#1e5a40" />
        <rect x="334" y="76" width="26" height="20" rx="5" fill="#fde68a" stroke="#b45309" strokeWidth="1.2" />
        <text x="347" y="89" textAnchor="middle" fontSize="8" fontWeight="900" fill="#78350f">Ca²⁺</text>
        <text x="347" y="140" textAnchor="middle" fontSize="8.2" fontWeight="800" fill="#1e5a40" direction="rtl">
          الجيب الحمضي (−) + <tspan direction="ltr" unicodeBidi="isolate">Ca²⁺</tspan>
        </text>
        <text x="347" y="158" textAnchor="middle" fontSize="8.6" fontWeight="900" fill="#14532d" direction="rtl">
          قناة <tspan direction="ltr" unicodeBidi="isolate">ASIC1a</tspan> مغلقة
        </text>
      </g>

      {/* 2. pH 6.0 */}
      <g>
        <rect x="147" y="10" width="126" height="186" rx="8" fill="#fef2f2" stroke="#fecaca" strokeWidth="1.3" />
        <text x="210" y="28" textAnchor="middle" fontSize="9.2" fontWeight="900" fill="#b91c1c">pH = 6.0 (جلطة)</text>
        <rect x="160" y="54" width="34" height="66" rx="8" fill="#b91c1c" />
        <rect x="226" y="54" width="34" height="66" rx="8" fill="#b91c1c" />
        <circle cx="195" cy="70" r="8" fill="#fde68a" />
        <text x="195" y="73" textAnchor="middle" fontSize="7.5" fontWeight="900" fill="#92400e">H⁺</text>
        <circle cx="225" cy="70" r="8" fill="#fde68a" />
        <text x="225" y="73" textAnchor="middle" fontSize="7.5" fontWeight="900" fill="#92400e">H⁺</text>
        <path d="M210 46 L210 128" stroke="#dc2626" strokeWidth="2.6" />
        <polygon points="205,123 215,123 210,132" fill="#dc2626" />
        <text x="210" y="148" textAnchor="middle" fontSize="8.2" fontWeight="800" fill="#991b1b" direction="rtl">
          انفتاح ← دخول <tspan direction="ltr" unicodeBidi="isolate">Ca²⁺</tspan>
        </text>
        <text x="210" y="166" textAnchor="middle" fontSize="8.4" fontWeight="900" fill="#b91c1c" direction="rtl">
          موت الخلية العصبية
        </text>
      </g>

      {/* 3. pH 6.0 + PcTx1 */}
      <g>
        <rect x="10" y="10" width="126" height="186" rx="8" fill="#eef6f0" stroke="#0f766e" strokeWidth="1.4" />
        <text x="73" y="28" textAnchor="middle" fontSize="9" fontWeight="900" fill="#0f766e">pH 6 + PcTx1</text>
        <rect x="30" y="54" width="38" height="66" rx="8" fill="#0f766e" />
        <rect x="78" y="54" width="38" height="66" rx="8" fill="#0f766e" />
        <rect x="46" y="42" width="54" height="22" rx="6" fill="#0d9488" stroke="#115e59" strokeWidth="1.3" />
        <text x="73" y="56" textAnchor="middle" fontSize="8.2" fontWeight="900" fill="#ffffff">PcTx1 (+)</text>
        <text x="73" y="142" textAnchor="middle" fontSize="8" fontWeight="800" fill="#0f766e" direction="rtl">
          تجاذب مع الجيب (−)
        </text>
        <text x="73" y="160" textAnchor="middle" fontSize="8.4" fontWeight="900" fill="#134e4a" direction="rtl">
          منع <tspan direction="ltr" unicodeBidi="isolate">H⁺</tspan> ← قناة مغلقة
        </text>
      </g>
    </svg>
  );
}

export function SchemaAtvaBbb2026() {
  return (
    <svg
      viewBox="0 0 420 208"
      className="w-full"
      style={{ direction: 'ltr' }}
      role="img"
      aria-label="الوثيقة 2 (ب وج): عبور الجسم المضاد ATV-Aβ عبر مستقبل TfR للحاجز الدموي الدماغي مقارنة بـ Anti-Aβ"
    >
      <rect x="0" y="0" width="420" height="208" rx="10" fill="#fbfaf5" />

      {/* الدم (يمين) */}
      <rect x="278" y="10" width="132" height="188" rx="8" fill="#fef2f2" stroke="#fecaca" strokeWidth="1.2" />
      <text x="344" y="28" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#991b1b" direction="rtl">
        الوعاء الدموي (الدم)
      </text>

      {/* جدار الحاجز الدموي الدماغي (وسط) */}
      <rect x="184" y="10" width="84" height="188" rx="6" fill="#fef3c7" stroke="#d97706" strokeWidth="1.5" />
      <text x="226" y="28" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#92400e" direction="rtl">
        الحاجز الدماغي
      </text>

      {/* النسيج الدماغي (يسار) */}
      <rect x="10" y="10" width="164" height="188" rx="8" fill="#eef6f0" stroke="#b9d6c2" strokeWidth="1.2" />
      <text x="92" y="28" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#1e5a40" direction="rtl">
        النسيج الدماغي (المخ)
      </text>

      {/* مسار Anti-Aβ العادي: لا يعبر */}
      <rect x="292" y="48" width="98" height="28" rx="6" fill="#ffffff" stroke="#dc2626" strokeWidth="1.3" />
      <text x="341" y="66" textAnchor="middle" fontSize="9" fontWeight="800" fill="#b91c1c">Anti-Aβ</text>
      <path d="M290 62 L270 62" stroke="#dc2626" strokeWidth="2" strokeDasharray="3 2" />
      <circle cx="268" cy="62" r="8" fill="#dc2626" />
      <text x="268" y="65.5" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#ffffff">✕</text>
      <text x="226" y="84" textAnchor="middle" fontSize="7.6" fontWeight="800" fill="#b91c1c" direction="rtl">
        لا يعبر الجدار
      </text>

      {/* مسار ATV-Aβ: يرتبط بـ TfR ويعبر */}
      <rect x="292" y="114" width="98" height="32" rx="6" fill="#1e5a40" />
      <text x="341" y="129" textAnchor="middle" fontSize="9" fontWeight="900" fill="#ffffff">ATV-Aβ</text>
      <text x="341" y="141" textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#dcfce7">+ موقع TfR</text>

      {/* مستقبل TfR على الجدار */}
      <rect x="196" y="116" width="60" height="28" rx="6" fill="#0f766e" />
      <text x="226" y="133" textAnchor="middle" fontSize="8.8" fontWeight="900" fill="#ffffff">TfR</text>

      <path d="M290 130 L260 130" stroke="#1e5a40" strokeWidth="2.4" />
      <polygon points="264,125 256,130 264,135" fill="#1e5a40" />

      <path d="M194 130 L158 130" stroke="#1e5a40" strokeWidth="2.4" />
      <polygon points="162,125 154,130 162,135" fill="#1e5a40" />
      <text x="226" y="160" textAnchor="middle" fontSize="7.6" fontWeight="800" fill="#134e4a" direction="rtl">
        اقتناص ثم إطراح
      </text>

      {/* معقّدات وبلعمة في المخ */}
      <rect x="22" y="96" width="132" height="72" rx="8" fill="#ffffff" stroke="#1e5a40" strokeWidth="1.4" />
      <text x="88" y="116" textAnchor="middle" fontSize="8.8" fontWeight="900" fill="#1e5a40" direction="rtl">
        تثبّت على صفائح <tspan direction="ltr" unicodeBidi="isolate">Aβ</tspan>
      </text>
      <text x="88" y="134" textAnchor="middle" fontSize="8.4" fontWeight="800" fill="#0f766e" direction="rtl">
        تشكّل معقّدات مناعية
      </text>
      <text x="88" y="152" textAnchor="middle" fontSize="8.4" fontWeight="800" fill="#14532d" direction="rtl">
        بلعمة وتخلّص من الصفائح ✓
      </text>
    </svg>
  );
}

export function SchemaRipArn2025() {
  return (
    <svg
      viewBox="0 0 420 198"
      className="w-full"
      style={{ direction: 'ltr' }}
      role="img"
      aria-label="أنواع الأحماض النووية الريبية في الهيولى وموضع تأثير بروتينات RIP المعطلة للريبوزوم"
    >
      <rect x="0" y="0" width="420" height="198" rx="10" fill="#fbfaf5" />
      <rect x="12" y="12" width="396" height="174" rx="8" fill="#eef6f0" stroke="#c8dfd0" strokeWidth="1.2" />
      <text x="210" y="30" textAnchor="middle" fontSize="9.8" fontWeight="900" fill="#1e5a40" direction="rtl">
        أنواع <tspan direction="ltr" unicodeBidi="isolate">ARN</tspan> في الهيولى وتأثير بروتينات <tspan direction="ltr" unicodeBidi="isolate">RIP</tspan>
      </text>

      {/* الريبوزوم */}
      <ellipse cx="220" cy="82" rx="64" ry="26" fill="#d9e8dc" stroke="#1e5a40" strokeWidth="1.8" />
      <ellipse cx="220" cy="116" rx="52" ry="16" fill="#ffffff" stroke="#1e5a40" strokeWidth="1.6" />
      <text x="220" y="84" textAnchor="middle" fontSize="9.2" fontWeight="900" fill="#1e5a40">ARNr + بروتينات</text>

      {/* خيط ARNm */}
      <line x1="86" y1="114" x2="354" y2="114" stroke="#0f766e" strokeWidth="3.2" />
      <text x="364" y="117" textAnchor="start" fontSize="9" fontWeight="900" fill="#0f766e">ARNm</text>

      {/* ARNt */}
      <rect x="200" y="42" width="40" height="22" rx="6" fill="#fef3c7" stroke="#b45309" strokeWidth="1.4" />
      <text x="220" y="56" textAnchor="middle" fontSize="8.8" fontWeight="900" fill="#92400e">ARNt</text>

      {/* RIP */}
      <rect x="24" y="48" width="112" height="44" rx="8" fill="#fef2f2" stroke="#dc2626" strokeWidth="1.5" />
      <text x="80" y="66" textAnchor="middle" fontSize="9.2" fontWeight="900" fill="#b91c1c">بروتين RIP</text>
      <text x="80" y="82" textAnchor="middle" fontSize="7.8" fontWeight="800" fill="#991b1b" direction="rtl">
        قطع رابطة أدنين–ريبوز
      </text>
      <path d="M138 72 L166 78" stroke="#dc2626" strokeWidth="2.2" />
      <polygon points="162,73 171,79 160,82" fill="#dc2626" />

      <text x="210" y="160" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#334155" direction="rtl">
        تتوقّف الترجمة عند تخريب بنية <tspan direction="ltr" unicodeBidi="isolate">ARN</tspan> ← توقّف تكاثر الخلايا السرطانية
      </text>
    </svg>
  );
}

export function SchemaGlycolyse2025() {
  return (
    <svg
      viewBox="0 0 420 220"
      className="w-full"
      style={{ direction: 'ltr' }}
      role="img"
      aria-label="وثيقة التمرين 1: مخطط التحلل السكري في الهيولى بالعناصر المرمزة A وB وC وD وD' وموضع تثبيط 2-DG"
    >
      <rect x="0" y="0" width="420" height="220" rx="10" fill="#fbfaf5" />
      <rect x="10" y="10" width="400" height="200" rx="8" fill="#eef6f0" stroke="#c8dfd0" strokeWidth="1.2" />
      <text x="398" y="28" textAnchor="end" fontSize="9.2" fontWeight="900" fill="#1e5a40" direction="rtl">
        الهيولى — مخطّط التحلّل السكري
      </text>

      {/* غلوكوز */}
      <rect x="294" y="42" width="104" height="32" rx="7" fill="#ffffff" stroke="#1e5a40" strokeWidth="1.6" />
      <text x="346" y="57" textAnchor="middle" fontSize="9.2" fontWeight="900" fill="#1e5a40" direction="rtl">
        غلوكوز
      </text>
      <text x="346" y="69" textAnchor="middle" fontSize="7.8" fontWeight="700" fill="#475569">C₆H₁₂O₆</text>

      {/* سهم الخطوة 1: 2A -> 2B */}
      <path d="M292 58 L244 58" stroke="#1e5a40" strokeWidth="2.2" />
      <polygon points="248,53 238,58 248,63" fill="#1e5a40" />
      <text x="268" y="48" textAnchor="middle" fontSize="8.8" fontWeight="900" fill="#b45309">2 A → 2 B</text>

      {/* تثبيط 2-DG على الخطوة الأولى */}
      <rect x="234" y="86" width="68" height="24" rx="6" fill="#fef2f2" stroke="#dc2626" strokeWidth="1.4" />
      <text x="268" y="101" textAnchor="middle" fontSize="8.8" fontWeight="900" fill="#b91c1c">✕ 2-DG</text>
      <line x1="268" y1="86" x2="268" y2="62" stroke="#dc2626" strokeWidth="1.6" />

      {/* فركتوز 1,6 ثنائي الفوسفات */}
      <rect x="130" y="40" width="106" height="36" rx="7" fill="#d7ebde" stroke="#1e5a40" strokeWidth="1.6" />
      <text x="183" y="55" textAnchor="middle" fontSize="8.4" fontWeight="900" fill="#14532d" direction="rtl">
        فركتوز 1،6
      </text>
      <text x="183" y="68" textAnchor="middle" fontSize="8.2" fontWeight="800" fill="#14532d" direction="rtl">
        ثنائي الفوسفات
      </text>

      {/* سهم الخطوة 2 */}
      <path d="M183 78 L183 132" stroke="#1e5a40" strokeWidth="2.2" />
      <polygon points="178,128 188,128 183,138" fill="#1e5a40" />

      {/* التفاعلات المرافقة: 4B + 4C -> 4A و 2D -> 2D' */}
      <rect x="210" y="118" width="174" height="26" rx="6" fill="#fef3c7" stroke="#d97706" strokeWidth="1.2" />
      <text x="297" y="135" textAnchor="middle" fontSize="9" fontWeight="900" fill="#92400e">
        4 B + 4 C → 4 A
      </text>

      <rect x="210" y="152" width="174" height="26" rx="6" fill="#e0f2fe" stroke="#0284c7" strokeWidth="1.2" />
      <text x="297" y="169" textAnchor="middle" fontSize="9" fontWeight="900" fill="#0369a1">
        2 D → 2 D′
      </text>

      {/* 2 حمض البيروفيك */}
      <rect x="26" y="140" width="166" height="44" rx="8" fill="#1e5a40" />
      <text x="109" y="159" textAnchor="middle" fontSize="9.6" fontWeight="900" fill="#ffffff" direction="rtl">
        <tspan direction="ltr" unicodeBidi="isolate">2</tspan> حمض البيروفيك
      </text>
      <text x="109" y="174" textAnchor="middle" fontSize="8.2" fontWeight="700" fill="#dcfce7">
        2 CH₃–CO–COOH
      </text>
    </svg>
  );
}

export function SchemaVihLt42024() {
  return (
    <svg
      viewBox="0 0 420 226"
      className="w-full"
      style={{ direction: 'ltr' }}
      role="img"
      aria-label="وثيقة التمرين 1: المراحل الست لتطور فيروس VIH داخل الخلية LT4 وموضع تأثير دواء Zalcitabine على المرحلة 2"
    >
      <rect x="0" y="0" width="420" height="226" rx="10" fill="#fbfaf5" />
      {/* الخلية LT4 */}
      <rect x="16" y="34" width="388" height="180" rx="22" fill="#eef6f0" stroke="#1e5a40" strokeWidth="2" />
      <text x="388" y="54" textAnchor="end" fontSize="9.5" fontWeight="900" fill="#1e5a40" direction="rtl">
        خلية لمفاوية <tspan direction="ltr" unicodeBidi="isolate">LT4</tspan>
      </text>

      {/* نواة LT4 */}
      <ellipse cx="164" cy="146" rx="92" ry="52" fill="#d9e8dc" stroke="#2f5d47" strokeWidth="1.5" strokeDasharray="5 3" />
      <text x="164" y="190" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#1e5a40" direction="rtl">
        نواة <tspan direction="ltr" unicodeBidi="isolate">LT4 (ADN)</tspan>
      </text>

      {/* المرحلة 1: تثبّت على CD4 */}
      <circle cx="336" cy="24" r="14" fill="#b91c1c" />
      <text x="336" y="27.5" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#ffffff">VIH</text>
      <circle cx="336" cy="54" r="11" fill="#1e5a40" />
      <text x="336" y="57.5" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#ffffff">1</text>
      <text x="304" y="56" textAnchor="end" fontSize="8" fontWeight="800" fill="#1e5a40">gp120/CD4</text>

      {/* المرحلة 2: استنساخ عكسي + Zalcitabine */}
      <path d="M336 66 L316 96" stroke="#1e5a40" strokeWidth="2" />
      <circle cx="308" cy="106" r="11" fill="#b91c1c" />
      <text x="308" y="109.5" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#ffffff">2</text>
      <text x="342" y="109" textAnchor="start" fontSize="8" fontWeight="800" fill="#334155">ARNv → ADNv</text>

      <rect x="274" y="130" width="116" height="24" rx="6" fill="#fef2f2" stroke="#dc2626" strokeWidth="1.4" />
      <text x="332" y="145" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#b91c1c">✕ Zalcitabine</text>
      <line x1="308" y1="130" x2="308" y2="118" stroke="#dc2626" strokeWidth="1.6" />

      {/* المرحلة 3: إدماج في النواة */}
      <path d="M296 108 L224 134" stroke="#1e5a40" strokeWidth="2" />
      <circle cx="212" cy="138" r="11" fill="#1e5a40" />
      <text x="212" y="141.5" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#ffffff">3</text>

      {/* المرحلة 4: استنساخ داخل النواة */}
      <path d="M200 138 L152 138" stroke="#1e5a40" strokeWidth="2" />
      <circle cx="140" cy="138" r="11" fill="#1e5a40" />
      <text x="140" y="141.5" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#ffffff">4</text>

      {/* المرحلة 5: ترجمة في الهيولى */}
      <path d="M132 128 L104 92" stroke="#1e5a40" strokeWidth="2" />
      <circle cx="96" cy="82" r="11" fill="#1e5a40" />
      <text x="96" y="85.5" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#ffffff">5</text>

      {/* المرحلة 6: تبرعم وتحرير */}
      <path d="M88 72 L58 44" stroke="#1e5a40" strokeWidth="2" />
      <circle cx="52" cy="36" r="11" fill="#0f766e" />
      <text x="52" y="39.5" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#ffffff">6</text>
    </svg>
  );
}

export function SchemaTraduction2024() {
  return (
    <svg
      viewBox="0 0 420 214"
      className="w-full"
      style={{ direction: 'ltr' }}
      role="img"
      aria-label="وثيقة التمرين 1: مراحل الترجمة وموضع تأثير المضادين الحيويين Oxazolidinone وTetracycline"
    >
      <rect x="0" y="0" width="420" height="214" rx="10" fill="#fbfaf5" />
      <rect x="10" y="10" width="400" height="194" rx="8" fill="#eef6f0" stroke="#c8dfd0" strokeWidth="1.2" />

      {/* خيط ARNm */}
      <line x1="28" y1="134" x2="392" y2="134" stroke="#0f766e" strokeWidth="3.5" />
      <text x="34" y="150" textAnchor="start" fontSize="8.8" fontWeight="900" fill="#0f766e">5′ — ARNm — 3′</text>

      {/* تحت الوحدة الصغرى */}
      <ellipse cx="212" cy="144" rx="84" ry="18" fill="#ffffff" stroke="#1e5a40" strokeWidth="1.8" />
      <text x="212" y="147.5" textAnchor="middle" fontSize="8.4" fontWeight="800" fill="#1e5a40" direction="rtl">
        تحت الوحدة الصغرى
      </text>

      {/* تحت الوحدة الكبرى (موقعا P و A) */}
      <path
        d="M126 120 C126 58, 298 58, 298 120 Z"
        fill="#d7ebde"
        stroke="#1e5a40"
        strokeWidth="2"
      />
      <rect x="158" y="84" width="44" height="34" rx="6" fill="#ffffff" stroke="#1e5a40" strokeWidth="1.3" />
      <text x="180" y="105" textAnchor="middle" fontSize="10" fontWeight="900" fill="#1e5a40">P</text>
      <rect x="220" y="84" width="44" height="34" rx="6" fill="#ffffff" stroke="#1e5a40" strokeWidth="1.3" />
      <text x="242" y="105" textAnchor="middle" fontSize="10" fontWeight="900" fill="#1e5a40">A</text>

      {/* ARNt-Met و ARNt-AA2 */}
      <rect x="164" y="54" width="32" height="22" rx="5" fill="#fef3c7" stroke="#b45309" strokeWidth="1.3" />
      <text x="180" y="68" textAnchor="middle" fontSize="8" fontWeight="900" fill="#92400e">Met</text>
      <text x="180" y="130" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#14532d">AUG</text>

      {/* المضاد 1: Oxazolidinone */}
      <rect x="18" y="24" width="124" height="36" rx="7" fill="#fef2f2" stroke="#dc2626" strokeWidth="1.4" />
      <text x="80" y="39" textAnchor="middle" fontSize="8.6" fontWeight="900" fill="#b91c1c">✕ Oxazolidinone</text>
      <text x="80" y="53" textAnchor="middle" fontSize="7.6" fontWeight="800" fill="#991b1b" direction="rtl">
        يمنع تجمّع تحت الوحدتين
      </text>
      <path d="M128 60 L144 76" stroke="#dc2626" strokeWidth="1.8" />

      {/* المضاد 2: Tetracycline */}
      <rect x="278" y="24" width="124" height="36" rx="7" fill="#fef2f2" stroke="#dc2626" strokeWidth="1.4" />
      <text x="340" y="39" textAnchor="middle" fontSize="8.6" fontWeight="900" fill="#b91c1c">✕ Tetracycline</text>
      <text x="340" y="53" textAnchor="middle" fontSize="7.6" fontWeight="800" fill="#991b1b" direction="rtl">
        تتثبّت على الموقع <tspan direction="ltr" unicodeBidi="isolate">A</tspan>
      </text>
      <path d="M294 60 L262 86" stroke="#dc2626" strokeWidth="1.8" />

      <text x="210" y="186" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#334155" direction="rtl">
        تحتاج الترجمة إلى: <tspan direction="ltr" unicodeBidi="isolate">ARNm</tspan> · ريبوزومات · <tspan direction="ltr" unicodeBidi="isolate">ARNt</tspan> · أحماض أمينية · <tspan direction="ltr" unicodeBidi="isolate">ATP</tspan>
      </text>
    </svg>
  );
}

export function SchemaMembrane2022() {
  const cols = [32, 54, 76, 98, 120, 186, 208, 230, 294, 316, 338, 360, 382];
  return (
    <svg
      viewBox="0 0 420 220"
      className="w-full"
      style={{ direction: 'ltr' }}
      role="img"
      aria-label="وثيقة التمرين 1 (بكالوريا 2022 م1): بنية الغشاء الهيولي للخلية الحيوانية"
    >
      <rect x="0" y="0" width="420" height="220" rx="10" fill="#fbfaf5" />
      <rect x="10" y="10" width="400" height="62" rx="8" fill="#eef6f0" />
      <text x="210" y="28" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#1e5a40" direction="rtl">
        وسط خارج خلوي
      </text>

      <rect x="10" y="148" width="400" height="62" rx="8" fill="#f5f3ec" />
      <text x="210" y="198" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#475569" direction="rtl">
        وسط داخل خلوي (الهيولى)
      </text>

      {/* طبقة فوسفوليبيد مضاعفة */}
      {cols.map((x) => (
        <g key={x}>
          <circle cx={x} cy="82" r="7" fill="#d97706" stroke="#92400e" strokeWidth="1.2" />
          <line x1={x - 2.5} y1="89" x2={x - 3} y2="108" stroke="#b45309" strokeWidth="1.3" />
          <line x1={x + 2.5} y1="89" x2={x + 3} y2="108" stroke="#b45309" strokeWidth="1.3" />
          <circle cx={x} cy="138" r="7" fill="#d97706" stroke="#92400e" strokeWidth="1.2" />
          <line x1={x - 2.5} y1="131" x2={x - 3} y2="112" stroke="#b45309" strokeWidth="1.3" />
          <line x1={x + 2.5} y1="131" x2={x + 3} y2="112" stroke="#b45309" strokeWidth="1.3" />
        </g>
      ))}

      {/* بروتين ضمني */}
      <rect x="134" y="68" width="38" height="84" rx="14" fill="#1e5a40" stroke="#143d2b" strokeWidth="1.5" />
      <text x="153" y="106" textAnchor="middle" fontSize="7.6" fontWeight="800" fill="#ffffff" direction="rtl">بروتين</text>
      <text x="153" y="118" textAnchor="middle" fontSize="7.6" fontWeight="800" fill="#dcfce7" direction="rtl">ضمني</text>

      {/* غليكوبروتين + سلسلة سكرية */}
      <rect x="244" y="66" width="36" height="86" rx="12" fill="#0f766e" stroke="#115e59" strokeWidth="1.5" />
      <text x="262" y="108" textAnchor="middle" fontSize="7.2" fontWeight="800" fill="#ffffff" direction="rtl">غليكو-</text>
      <text x="262" y="119" textAnchor="middle" fontSize="7.2" fontWeight="800" fill="#ccfbf1" direction="rtl">بروتين</text>
      <path d="M262 66 L262 52 L274 44 L286 52 M262 52 L250 44" stroke="#0d9488" strokeWidth="2" fill="none" />
      <circle cx="250" cy="44" r="3.5" fill="#14b8a6" />
      <circle cx="274" cy="44" r="3.5" fill="#14b8a6" />
      <circle cx="286" cy="52" r="3.5" fill="#14b8a6" />
      <text x="296" y="45" textAnchor="start" fontSize="8" fontWeight="800" fill="#0f766e" direction="rtl">
        سلسلة سكرية
      </text>

      {/* بروتين سطحي خارجي */}
      <ellipse cx="76" cy="60" rx="28" ry="12" fill="#3f7d5e" stroke="#1e5a40" strokeWidth="1.3" />
      <text x="76" y="63" textAnchor="middle" fontSize="7.5" fontWeight="800" fill="#ffffff" direction="rtl">
        سطحي خارجي
      </text>

      {/* بروتين سطحي داخلي */}
      <ellipse cx="338" cy="160" rx="30" ry="12" fill="#3f7d5e" stroke="#1e5a40" strokeWidth="1.3" />
      <text x="338" y="163" textAnchor="middle" fontSize="7.5" fontWeight="800" fill="#ffffff" direction="rtl">
        سطحي داخلي
      </text>

      {/* كولسترول */}
      <rect x="204" y="96" width="8" height="28" rx="3" fill="#b91c1c" />
      <text x="208" y="176" textAnchor="middle" fontSize="7.8" fontWeight="800" fill="#92400e" direction="rtl">
        طبقة مضاعفة من الفوسفوليبيدات + كولسترول
      </text>
    </svg>
  );
}

export function SchemaSynapsesCircuit2022() {
  return (
    <svg
      viewBox="0 0 420 218"
      className="w-full"
      style={{ direction: 'ltr' }}
      role="img"
      aria-label="الوثيقة 1 (أ) بكالوريا 2022 م1: تركيب تجريبي لثلاثة عصبونات ع1 وع2 وع3 مع أجهزة التسجيل ج1 وج2 وج3 والمنطقة س"
    >
      <rect x="0" y="0" width="420" height="218" rx="10" fill="#fbfaf5" />
      <rect x="10" y="10" width="400" height="198" rx="8" fill="#eef6f0" stroke="#c8dfd0" strokeWidth="1.2" />

      {/* العصبون ع1 (حسي) */}
      <path d="M36 74 H210" stroke="#1e5a40" strokeWidth="3.5" />
      <circle cx="216" cy="74" r="10" fill="#d7ebde" stroke="#1e5a40" strokeWidth="2" />
      <text x="84" y="64" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#1e5a40" direction="rtl">عصبون ع1</text>

      {/* تنبيه ت1 وتسجيل ج1 */}
      <rect x="44" y="24" width="32" height="20" rx="5" fill="#fef3c7" stroke="#b45309" strokeWidth="1.3" />
      <text x="60" y="38" textAnchor="middle" fontSize="8.8" fontWeight="900" fill="#92400e">ت1</text>
      <line x1="60" y1="44" x2="60" y2="72" stroke="#b45309" strokeWidth="1.6" />

      <rect x="132" y="24" width="34" height="22" rx="5" fill="#ffffff" stroke="#1e5a40" strokeWidth="1.5" />
      <text x="149" y="39" textAnchor="middle" fontSize="8.8" fontWeight="900" fill="#1e5a40">ج1</text>
      <line x1="149" y1="46" x2="149" y2="72" stroke="#1e5a40" strokeWidth="1.5" />

      {/* العصبون ع2 (نازل مثبّط) */}
      <path d="M36 164 H196 L216 96" stroke="#b91c1c" strokeWidth="3" fill="none" />
      <path d="M196 164 H254" stroke="#b91c1c" strokeWidth="3" />
      <circle cx="216" cy="92" r="6" fill="#fee2e2" stroke="#b91c1c" strokeWidth="1.6" />
      <circle cx="258" cy="164" r="7" fill="#fee2e2" stroke="#b91c1c" strokeWidth="1.6" />
      <text x="84" y="186" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#b91c1c" direction="rtl">عصبون ع2</text>

      {/* تنبيه ت2 وتسجيل ج2 */}
      <rect x="44" y="122" width="32" height="20" rx="5" fill="#fef3c7" stroke="#b45309" strokeWidth="1.3" />
      <text x="60" y="136" textAnchor="middle" fontSize="8.8" fontWeight="900" fill="#92400e">ت2</text>
      <line x1="60" y1="142" x2="60" y2="162" stroke="#b45309" strokeWidth="1.6" />

      <rect x="132" y="122" width="34" height="22" rx="5" fill="#ffffff" stroke="#b91c1c" strokeWidth="1.5" />
      <text x="149" y="137" textAnchor="middle" fontSize="8.8" fontWeight="900" fill="#b91c1c">ج2</text>
      <line x1="149" y1="144" x2="149" y2="162" stroke="#b91c1c" strokeWidth="1.5" />

      {/* العصبون ع3 (محرّك) */}
      <ellipse cx="294" cy="118" rx="34" ry="54" fill="#ffffff" stroke="#0f766e" strokeWidth="2.4" />
      <path d="M328 118 H398" stroke="#0f766e" strokeWidth="3.5" />
      <text x="294" y="114" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#0f766e" direction="rtl">عصبون ع3</text>
      <text x="294" y="129" textAnchor="middle" fontSize="8" fontWeight="700" fill="#475569" direction="rtl">(محرّك)</text>

      {/* تسجيل ج3 */}
      <rect x="344" y="54" width="36" height="22" rx="5" fill="#ffffff" stroke="#0f766e" strokeWidth="1.5" />
      <text x="362" y="69" textAnchor="middle" fontSize="8.8" fontWeight="900" fill="#0f766e">ج3</text>
      <line x1="362" y1="76" x2="362" y2="116" stroke="#0f766e" strokeWidth="1.5" />

      {/* المنطقة س + المحقنة */}
      <ellipse cx="240" cy="116" rx="22" ry="44" fill="none" stroke="#d97706" strokeWidth="1.6" strokeDasharray="4 3" />
      <rect x="218" y="20" width="70" height="22" rx="6" fill="#fef3c7" stroke="#d97706" strokeWidth="1.3" />
      <text x="253" y="34" textAnchor="middle" fontSize="8.2" fontWeight="900" fill="#92400e" direction="rtl">
        حقن في (س)
      </text>
      <line x1="244" y1="42" x2="240" y2="72" stroke="#d97706" strokeWidth="1.6" />
    </svg>
  );
}

export function SchemaSynapsesMol2022() {
  return (
    <svg
      viewBox="0 0 420 220"
      className="w-full"
      style={{ direction: 'ltr' }}
      role="img"
      aria-label="الوثيقة 2 بكالوريا 2022 م1: آلية عمل المشبكين في الحالة أ (ع1 مع ع3) والحالة ب (تدخل ع2 بـ GABA)"
    >
      <rect x="0" y="0" width="420" height="220" rx="10" fill="#fbfaf5" />

      {/* الحالة (أ): ع1 -> ع3 */}
      <rect x="216" y="10" width="194" height="200" rx="8" fill="#eef6f0" stroke="#b9d6c2" strokeWidth="1.3" />
      <text x="313" y="27" textAnchor="middle" fontSize="9.2" fontWeight="900" fill="#1e5a40" direction="rtl">
        الشكل (أ): تنبيه ع1 فقط
      </text>
      <rect x="242" y="38" width="142" height="58" rx="12" fill="#ffffff" stroke="#1e5a40" strokeWidth="1.6" />
      <text x="313" y="54" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#1e5a40">نهاية ع1 (دخول Ca²⁺)</text>
      <circle cx="290" cy="76" r="7" fill="#d97706" />
      <circle cx="313" cy="80" r="7" fill="#d97706" />
      <circle cx="336" cy="76" r="7" fill="#d97706" />
      <text x="313" y="114" textAnchor="middle" fontSize="8.2" fontWeight="900" fill="#92400e" direction="rtl">
        تحرير الغلوتامات (Glu)
      </text>
      <rect x="234" y="128" width="158" height="68" rx="10" fill="#d7ebde" stroke="#1e5a40" strokeWidth="1.6" />
      <text x="313" y="148" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#14532d">غشاء ع3 — قناة Na⁺</text>
      <text x="313" y="166" textAnchor="middle" fontSize="8.2" fontWeight="800" fill="#1e5a40" direction="rtl">
        دخول <tspan direction="ltr" unicodeBidi="isolate">Na⁺</tspan> ← <tspan direction="ltr" unicodeBidi="isolate">PPSE</tspan>
      </text>

      {/* الحالة (ب): تدخل ع2 */}
      <rect x="10" y="10" width="196" height="200" rx="8" fill="#fef2f2" stroke="#fecaca" strokeWidth="1.3" />
      <text x="108" y="27" textAnchor="middle" fontSize="9.2" fontWeight="900" fill="#991b1b" direction="rtl">
        الشكل (ب): تدخّل ع2 (GABA)
      </text>
      <rect x="22" y="38" width="76" height="46" rx="8" fill="#fee2e2" stroke="#b91c1c" strokeWidth="1.4" />
      <text x="60" y="56" textAnchor="middle" fontSize="8.2" fontWeight="900" fill="#991b1b">نهاية ع2</text>
      <text x="60" y="72" textAnchor="middle" fontSize="8" fontWeight="800" fill="#b91c1c">GABA</text>

      <rect x="112" y="38" width="84" height="58" rx="8" fill="#ffffff" stroke="#1e5a40" strokeWidth="1.4" />
      <text x="154" y="54" textAnchor="middle" fontSize="8" fontWeight="900" fill="#1e5a40">نهاية ع1</text>
      <text x="154" y="68" textAnchor="middle" fontSize="7.4" fontWeight="800" fill="#b91c1c">GABAb · خروج K⁺</text>
      <text x="154" y="82" textAnchor="middle" fontSize="7.4" fontWeight="800" fill="#b91c1c">✕ دخول Ca²⁺</text>
      <path d="M98 60 L110 60" stroke="#b91c1c" strokeWidth="1.8" />

      <rect x="22" y="128" width="174" height="68" rx="10" fill="#ffffff" stroke="#b91c1c" strokeWidth="1.5" />
      <text x="109" y="146" textAnchor="middle" fontSize="8.2" fontWeight="900" fill="#991b1b">غشاء ع3</text>
      <text x="109" y="162" textAnchor="middle" fontSize="7.8" fontWeight="800" fill="#7f1d1d">
        GABAa (دخول Cl⁻) + GABAb (خروج K⁺)
      </text>
      <text x="109" y="180" textAnchor="middle" fontSize="8.2" fontWeight="900" fill="#b91c1c">
        PPSI (تثبيط قبل وبعد مشبكي)
      </text>
      <path d="M60 84 L60 126" stroke="#b91c1c" strokeWidth="1.8" />
    </svg>
  );
}

export function SchemaRepos2022() {
  return (
    <svg
      viewBox="0 0 420 210"
      className="w-full"
      style={{ direction: 'ltr' }}
      role="img"
      aria-label="وثيقة التمرين 1 (بكالوريا 2022 م2): غشاء الليف العصبي أثناء الراحة مع قنوات التسرب والمضخة Na+/K+"
    >
      <rect x="0" y="0" width="420" height="210" rx="10" fill="#fbfaf5" />
      {/* وسط خارج خلوي */}
      <rect x="10" y="10" width="400" height="62" rx="8" fill="#eef6f0" />
      <text x="396" y="28" textAnchor="end" fontSize="9.2" fontWeight="900" fill="#1e5a40" direction="rtl">
        وسط خارج خلوي (+) — غنيّ بـ <tspan direction="ltr" unicodeBidi="isolate">Na⁺</tspan>
      </text>
      <text x="58" y="28" textAnchor="middle" fontSize="9" fontWeight="900" fill="#0f766e">[Na⁺] ≫ [K⁺]</text>

      {/* الغشاء الهيولي */}
      <rect x="10" y="76" width="400" height="58" rx="4" fill="#fef3c7" stroke="#d97706" strokeWidth="1.5" />
      <text x="396" y="128" textAnchor="end" fontSize="7.8" fontWeight="800" fill="#92400e" direction="rtl">
        غشاء الليف العصبي (−70 mV)
      </text>

      {/* وسط داخل خلوي */}
      <rect x="10" y="138" width="400" height="62" rx="8" fill="#f5f3ec" />
      <text x="396" y="190" textAnchor="end" fontSize="9.2" fontWeight="900" fill="#475569" direction="rtl">
        وسط داخل خلوي (−) — غنيّ بـ <tspan direction="ltr" unicodeBidi="isolate">K⁺</tspan>
      </text>
      <text x="58" y="190" textAnchor="middle" fontSize="9" fontWeight="900" fill="#b91c1c">[K⁺] ≫ [Na⁺]</text>

      {/* قنوات تسرب K+ (أكثر عددا) */}
      {[56, 114, 172].map((x) => (
        <g key={x}>
          <rect x={x - 16} y="70" width="32" height="70" rx="8" fill="#1e5a40" />
          <text x={x} y="108" textAnchor="middle" fontSize="8" fontWeight="900" fill="#ffffff">K⁺</text>
          <path d={`M${x} 152 L${x} 54`} stroke="#1e5a40" strokeWidth="2" />
          <polygon points={`${x - 4},58 ${x + 4},58 ${x},50`} fill="#1e5a40" />
        </g>
      ))}

      {/* قناة تسرب Na+ (أقل عددا) */}
      <rect x="224" y="70" width="32" height="70" rx="8" fill="#0f766e" />
      <text x="240" y="108" textAnchor="middle" fontSize="8" fontWeight="900" fill="#ffffff">Na⁺</text>
      <path d="M240 52 L240 150" stroke="#0f766e" strokeWidth="2" />
      <polygon points="236,146 244,146 240,154" fill="#0f766e" />

      {/* مضخة Na+/K+ ATPase */}
      <rect x="292" y="66" width="84" height="78" rx="14" fill="#b91c1c" stroke="#7f1d1d" strokeWidth="1.6" />
      <text x="334" y="96" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#ffffff" direction="rtl">مضخّة</text>
      <text x="334" y="110" textAnchor="middle" fontSize="8.8" fontWeight="900" fill="#fde68a">Na⁺ / K⁺</text>
      <text x="334" y="126" textAnchor="middle" fontSize="7.6" fontWeight="800" fill="#ffffff">ATP → ADP+Pi</text>
      <text x="312" y="56" textAnchor="middle" fontSize="8" fontWeight="900" fill="#b91c1c">↑ 3 Na⁺</text>
      <text x="358" y="160" textAnchor="middle" fontSize="8" fontWeight="900" fill="#b91c1c">↓ 2 K⁺</text>
    </svg>
  );
}

export function SchemaSynthese2021() {
  return (
    <svg
      viewBox="0 0 420 226"
      className="w-full"
      style={{ direction: 'ltr' }}
      role="img"
      aria-label="وثيقة التمرين 1 (بكالوريا 2021 م1): الشكل أ (المرحلتان أ وب والجزيئة س)، الشكل ب (البنية الفراغية)، الشكل ج (الروابط المرقمة 1 إلى 4)"
    >
      <rect x="0" y="0" width="420" height="226" rx="10" fill="#fbfaf5" />

      {/* الشكل (أ): الخلية */}
      <rect x="278" y="10" width="132" height="206" rx="8" fill="#eef6f0" stroke="#b9d6c2" strokeWidth="1.3" />
      <text x="344" y="26" textAnchor="middle" fontSize="9.2" fontWeight="900" fill="#1e5a40" direction="rtl">
        الشكل (أ)
      </text>
      <ellipse cx="344" cy="76" rx="48" ry="34" fill="#d7ebde" stroke="#1e5a40" strokeWidth="1.6" strokeDasharray="4 2" />
      <text x="344" y="62" textAnchor="middle" fontSize="8.2" fontWeight="900" fill="#1e5a40">ADN → ARNm</text>
      <rect x="306" y="74" width="76" height="20" rx="5" fill="#1e5a40" />
      <text x="344" y="87" textAnchor="middle" fontSize="8" fontWeight="900" fill="#ffffff" direction="rtl">
        المرحلة (أ)
      </text>
      <path d="M344 110 L344 132" stroke="#1e5a40" strokeWidth="2" />
      <polygon points="340,128 348,128 344,136" fill="#1e5a40" />
      <rect x="296" y="138" width="96" height="26" rx="6" fill="#ffffff" stroke="#0f766e" strokeWidth="1.5" />
      <text x="344" y="154" textAnchor="middle" fontSize="8.2" fontWeight="900" fill="#0f766e" direction="rtl">
        المرحلة (ب)
      </text>
      <path d="M344 164 L344 182" stroke="#0f766e" strokeWidth="2" />
      <rect x="302" y="184" width="84" height="22" rx="6" fill="#fef3c7" stroke="#b45309" strokeWidth="1.3" />
      <text x="344" y="198" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#92400e" direction="rtl">
        الجزيئة (س)
      </text>

      {/* الشكل (ب): البنية ثلاثية الأبعاد */}
      <rect x="150" y="10" width="120" height="206" rx="8" fill="#ffffff" stroke="#d6dfd8" strokeWidth="1.3" />
      <text x="210" y="26" textAnchor="middle" fontSize="9.2" fontWeight="900" fill="#1e5a40" direction="rtl">
        الشكل (ب)
      </text>
      <path
        d="M170 68 C176 42, 232 48, 224 84 C216 116, 254 114, 246 148 C238 178, 174 176, 174 134 C174 106, 214 104, 210 86"
        fill="none"
        stroke="#0f766e"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <rect x="160" y="42" width="32" height="16" rx="4" fill="#1e5a40" />
      <text x="176" y="53" textAnchor="middle" fontSize="7.5" fontWeight="900" fill="#ffffff">NH₂</text>
      <rect x="220" y="176" width="38" height="16" rx="4" fill="#b91c1c" />
      <text x="239" y="187" textAnchor="middle" fontSize="7.5" fontWeight="900" fill="#ffffff">COOH</text>
      <text x="210" y="206" textAnchor="middle" fontSize="7.6" fontWeight="800" fill="#475569" direction="rtl">
        حلزونات <tspan direction="ltr" unicodeBidi="isolate">α</tspan> ووريقات <tspan direction="ltr" unicodeBidi="isolate">β</tspan>
      </text>

      {/* الشكل (ج): الروابط المرقّمة 1..4 دون حرق الإجابة */}
      <rect x="10" y="10" width="132" height="206" rx="8" fill="#fefcf6" stroke="#d6dfd8" strokeWidth="1.3" />
      <text x="76" y="26" textAnchor="middle" fontSize="9.2" fontWeight="900" fill="#1e5a40" direction="rtl">
        الشكل (ج) — الروابط
      </text>
      {[
        { y: 54, num: '1', left: 'COO⁻ (Asp)', right: 'NH₃⁺ (Lys)' },
        { y: 96, num: '2', left: 'C=O', right: 'H–N' },
        { y: 138, num: '3', left: 'Cys–S', right: 'S–Cys' },
        { y: 180, num: '4', left: 'CH₃ (Ala)', right: 'CH(CH₃)₂' },
      ].map((r) => (
        <g key={r.num}>
          <rect x="16" y={r.y - 12} width="120" height="30" rx="6" fill="#ffffff" stroke="#e2e8e1" strokeWidth="1.2" />
          <text x="22" y={r.y + 6} textAnchor="start" fontSize="7.2" fontWeight="800" fill="#334155">{r.left}</text>
          <text x="130" y={r.y + 6} textAnchor="end" fontSize="7.2" fontWeight="800" fill="#334155">{r.right}</text>
          <circle cx="76" cy={r.y + 3} r="8.5" fill="#1e5a40" />
          <text x="76" y={r.y + 6} textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#ffffff">{r.num}</text>
        </g>
      ))}
    </svg>
  );
}

export function SchemaImmunite2021() {
  return (
    <svg
      viewBox="0 0 420 224"
      className="w-full"
      style={{ direction: 'ltr' }}
      role="img"
      aria-label="وثيقة التمرين 1 (بكالوريا 2021 م2): مراحل استجابة مناعية A وB وC وD مع البيانات المرقمة من 1 إلى 8"
    >
      <rect x="0" y="0" width="420" height="224" rx="10" fill="#fbfaf5" />

      {/* المرحلة A */}
      <rect x="316" y="14" width="94" height="196" rx="8" fill="#eef6f0" stroke="#b9d6c2" strokeWidth="1.2" />
      <text x="363" y="32" textAnchor="middle" fontSize="9" fontWeight="900" fill="#1e5a40" direction="rtl">
        المرحلة (A)
      </text>
      <circle cx="363" cy="94" r="24" fill="#ffffff" stroke="#1e5a40" strokeWidth="2" />
      <text x="363" y="97" textAnchor="middle" fontSize="10" fontWeight="900" fill="#1e5a40">1</text>
      <path d="M363 70 V58 M363 58 L356 50 M363 58 L370 50" stroke="#0f766e" strokeWidth="2" fill="none" />
      <text x="384" y="60" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#0f766e">2</text>
      <polygon points="363,40 356,50 370,50" fill="#b91c1c" />
      <text x="342" y="48" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#b91c1c">3</text>

      {/* المرحلة B */}
      <rect x="214" y="14" width="94" height="196" rx="8" fill="#eef6f0" stroke="#b9d6c2" strokeWidth="1.2" />
      <text x="261" y="32" textAnchor="middle" fontSize="9" fontWeight="900" fill="#1e5a40" direction="rtl">
        المرحلة (B)
      </text>
      <circle cx="242" cy="84" r="14" fill="#ffffff" stroke="#1e5a40" strokeWidth="1.6" />
      <circle cx="280" cy="84" r="14" fill="#ffffff" stroke="#1e5a40" strokeWidth="1.6" />
      <circle cx="261" cy="120" r="14" fill="#ffffff" stroke="#1e5a40" strokeWidth="1.6" />
      <text x="261" y="156" textAnchor="middle" fontSize="8" fontWeight="800" fill="#475569" direction="rtl">انقسامات</text>

      {/* المرحلة C */}
      <rect x="112" y="14" width="94" height="196" rx="8" fill="#eef6f0" stroke="#b9d6c2" strokeWidth="1.2" />
      <text x="159" y="32" textAnchor="middle" fontSize="9" fontWeight="900" fill="#1e5a40" direction="rtl">
        المرحلة (C)
      </text>
      <ellipse cx="159" cy="88" rx="28" ry="20" fill="#d7ebde" stroke="#1e5a40" strokeWidth="2" />
      <text x="159" y="92" textAnchor="middle" fontSize="10" fontWeight="900" fill="#1e5a40">4</text>
      <path d="M144 134 V146 M144 134 L138 126 M144 134 L150 126" stroke="#0f766e" strokeWidth="2" fill="none" />
      <path d="M174 134 V146 M174 134 L168 126 M174 134 L180 126" stroke="#0f766e" strokeWidth="2" fill="none" />
      <text x="159" y="166" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#0f766e">5</text>

      {/* المرحلة D */}
      <rect x="10" y="14" width="94" height="196" rx="8" fill="#fef3e8" stroke="#f2cfa9" strokeWidth="1.2" />
      <text x="57" y="32" textAnchor="middle" fontSize="9" fontWeight="900" fill="#9a3412" direction="rtl">
        المرحلة (D)
      </text>
      <circle cx="57" cy="70" r="14" fill="#fee2e2" stroke="#b91c1c" strokeWidth="1.6" />
      <text x="57" y="74" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#b91c1c">6</text>
      <path d="M57 86 L57 104" stroke="#9a3412" strokeWidth="1.8" />
      <rect x="47" y="106" width="20" height="12" rx="3" fill="#9a3412" />
      <text x="79" y="116" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#9a3412">7</text>
      <path d="M22 146 Q57 116 92 146 Q88 188 57 192 Q26 188 22 146 Z" fill="#fde68a" stroke="#b45309" strokeWidth="2" />
      <text x="57" y="168" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#78350f">8</text>

      {/* أسهم الربط */}
      <path d="M316 112 H308 M214 112 H206 M112 112 H104" stroke="#1e5a40" strokeWidth="2.4" />
    </svg>
  );
}

export function SchemaTerre2020() {
  return (
    <svg
      viewBox="0 0 420 226"
      className="w-full"
      style={{ direction: 'ltr' }}
      role="img"
      aria-label="وثيقة التمرين 1 (بكالوريا 2020 م1): مقطع في الكرة الأرضية مع الطبقات المرقمة 1 إلى 10 والانقطاعات A وB وC ومنطقة LVZ"
    >
      <rect x="0" y="0" width="420" height="226" rx="10" fill="#fbfaf5" />

      {/* مقطع طبقي للكرة الأرضية */}
      <rect x="30" y="14" width="360" height="22" fill="#dbeafe" stroke="#60a5fa" strokeWidth="1" />
      <text x="90" y="29" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#1d4ed8" direction="rtl">بحر (رواسب)</text>
      <path d="M210 14 L250 6 L340 8 L390 14 V36 H210 Z" fill="#d6d3d1" stroke="#57534e" strokeWidth="1.2" />
      <text x="300" y="27" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#1c1917">1</text>
      <text x="150" y="30" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#1e3a8a">2</text>

      {/* انقطاع A */}
      <line x1="30" y1="36" x2="390" y2="36" stroke="#dc2626" strokeWidth="2" strokeDasharray="5 3" />
      <text x="20" y="40" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#dc2626">A</text>

      {/* الرداء العلوي (4، 5، LVZ) */}
      <rect x="30" y="36" width="360" height="26" fill="#d7ebde" stroke="#1e5a40" strokeWidth="1" />
      <text x="190" y="53" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#1e5a40">4</text>

      <rect x="30" y="62" width="360" height="28" fill="#fef3c7" stroke="#d97706" strokeWidth="1" />
      <text x="140" y="80" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#92400e">5</text>
      <text x="280" y="80" textAnchor="middle" fontSize="8.8" fontWeight="900" fill="#b45309">LVZ</text>

      {/* أقواس تجميعية 3 و 6 */}
      <text x="404" y="38" textAnchor="middle" fontSize="9" fontWeight="900" fill="#1e5a40">3</text>
      <text x="404" y="68" textAnchor="middle" fontSize="9" fontWeight="900" fill="#92400e">6</text>

      {/* الرداء السفلي (7) */}
      <rect x="30" y="90" width="360" height="44" fill="#fed7aa" stroke="#ea580c" strokeWidth="1" />
      <text x="210" y="116" textAnchor="middle" fontSize="10" fontWeight="900" fill="#9a3412">7</text>

      {/* انقطاع B */}
      <line x1="30" y1="134" x2="390" y2="134" stroke="#dc2626" strokeWidth="2" strokeDasharray="5 3" />
      <text x="20" y="138" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#dc2626">B</text>
      <text x="396" y="138" textAnchor="end" fontSize="7.6" fontWeight="800" fill="#7c2d12">2900 Km</text>

      {/* النواة الخارجية (8) */}
      <rect x="30" y="134" width="360" height="40" fill="#fecaca" stroke="#dc2626" strokeWidth="1" />
      <text x="210" y="158" textAnchor="middle" fontSize="10" fontWeight="900" fill="#991b1b">8</text>

      {/* انقطاع C */}
      <line x1="30" y1="174" x2="390" y2="174" stroke="#7f1d1d" strokeWidth="2" strokeDasharray="5 3" />
      <text x="20" y="178" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#7f1d1d">C</text>
      <text x="396" y="178" textAnchor="end" fontSize="7.6" fontWeight="800" fill="#7f1d1d">5100 Km</text>

      {/* النواة الداخلية (9) والعمق (10) */}
      <rect x="30" y="174" width="360" height="36" fill="#fca5a5" stroke="#991b1b" strokeWidth="1" />
      <text x="210" y="196" textAnchor="middle" fontSize="10" fontWeight="900" fill="#7f1d1d">9</text>
      <text x="396" y="218" textAnchor="end" fontSize="8" fontWeight="900" fill="#475569">6371 Km · (10 = 8 + 9)</text>
    </svg>
  );
}

export function SchemaCmh2020() {
  return (
    <svg
      viewBox="0 0 420 220"
      className="w-full"
      style={{ direction: 'ltr' }}
      role="img"
      aria-label="وثيقة التمرين 1 (بكالوريا 2020 م2): النمطان أ وب من الخليتين س وع مع البيانات المرقمة 1 إلى 6"
    >
      <rect x="0" y="0" width="420" height="220" rx="10" fill="#fbfaf5" />

      {/* النمط (أ) — الخلية (س) */}
      <rect x="216" y="10" width="194" height="200" rx="10" fill="#eef6f0" stroke="#1e5a40" strokeWidth="1.6" />
      <text x="313" y="28" textAnchor="middle" fontSize="9.2" fontWeight="900" fill="#1e5a40" direction="rtl">
        النمط (أ) — الخلية (س)
      </text>
      <circle cx="348" cy="148" r="24" fill="#d7ebde" stroke="#1e5a40" strokeWidth="1.4" />
      <text x="348" y="152" textAnchor="middle" fontSize="8.2" fontWeight="900" fill="#1e5a40" direction="rtl">نواة</text>
      <rect x="278" y="114" width="42" height="24" rx="5" fill="#ffffff" stroke="#1e5a40" strokeWidth="1.3" />
      <text x="299" y="129" textAnchor="middle" fontSize="8" fontWeight="800" fill="#1e5a40" direction="rtl">ش.هـ</text>
      <rect x="266" y="76" width="54" height="22" rx="5" fill="#fef3c7" stroke="#b45309" strokeWidth="1.2" />
      <text x="293" y="90" textAnchor="middle" fontSize="7.5" fontWeight="800" fill="#92400e" direction="rtl">جهاز غولجي</text>
      <circle cx="246" cy="138" r="10" fill="#b91c1c" />
      <text x="246" y="142" textAnchor="middle" fontSize="9" fontWeight="900" fill="#ffffff">1</text>
      <circle cx="294" cy="48" r="10" fill="#0f766e" />
      <text x="294" y="52" textAnchor="middle" fontSize="9" fontWeight="900" fill="#ffffff">3</text>
      <rect x="336" y="42" width="56" height="24" rx="6" fill="#1e5a40" />
      <text x="364" y="57" textAnchor="middle" fontSize="9" fontWeight="900" fill="#ffffff">5</text>
      <path d="M256 136 L276 126 M294 112 L294 98 M294 74 L294 58 M306 50 L334 50" stroke="#1e5a40" strokeWidth="1.8" />

      {/* النمط (ب) — الخلية (ع) */}
      <rect x="10" y="10" width="194" height="200" rx="10" fill="#fefcf6" stroke="#b45309" strokeWidth="1.6" />
      <text x="107" y="28" textAnchor="middle" fontSize="9.2" fontWeight="900" fill="#92400e" direction="rtl">
        النمط (ب) — الخلية (ع)
      </text>
      <circle cx="44" cy="120" r="11" fill="#b91c1c" />
      <text x="44" y="124" textAnchor="middle" fontSize="9" fontWeight="900" fill="#ffffff">2</text>
      <ellipse cx="104" cy="132" rx="34" ry="24" fill="#fef3c7" stroke="#d97706" strokeWidth="1.4" />
      <text x="104" y="135" textAnchor="middle" fontSize="8" fontWeight="800" fill="#92400e" direction="rtl">حويصل</text>
      <circle cx="104" cy="64" r="11" fill="#0f766e" />
      <text x="104" y="68" textAnchor="middle" fontSize="9" fontWeight="900" fill="#ffffff">4</text>
      <rect x="140" y="44" width="52" height="26" rx="6" fill="#92400e" />
      <text x="166" y="60" textAnchor="middle" fontSize="9" fontWeight="900" fill="#ffffff">6</text>
      <path d="M56 122 L70 128 M104 106 L104 76 M116 62 L138 58" stroke="#92400e" strokeWidth="1.8" />
    </svg>
  );
}

export function SchemaDorsale2019() {
  return (
    <svg
      viewBox="0 0 420 220"
      className="w-full"
      style={{ direction: 'ltr' }}
      role="img"
      aria-label="وثيقة التمرين 1 (بكالوريا 2019 م1): مقطع في الظهرة المحيطية مع البيانات المرقمة 1 إلى 8 وخط تساوي الحرارة 1300 درجة مئوية"
    >
      <rect x="0" y="0" width="420" height="220" rx="10" fill="#fbfaf5" />
      {/* المحيط */}
      <rect x="14" y="12" width="392" height="44" fill="#dbeafe" stroke="#93c5fd" strokeWidth="1" />
      <text x="64" y="32" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#1d4ed8">0 Km</text>

      {/* الظهرة والريفت */}
      <path d="M14 56 L176 40 L200 54 L220 54 L244 40 L406 56 V96 H14 Z" fill="#cbd5e1" stroke="#475569" strokeWidth="1.4" />
      <circle cx="210" cy="42" r="9" fill="#1e5a40" />
      <text x="210" y="45.5" textAnchor="middle" fontSize="9" fontWeight="900" fill="#ffffff">1</text>
      <circle cx="130" cy="64" r="9" fill="#1e5a40" />
      <text x="130" y="67.5" textAnchor="middle" fontSize="9" fontWeight="900" fill="#ffffff">2</text>
      <circle cx="290" cy="76" r="9" fill="#1e5a40" />
      <text x="290" y="79.5" textAnchor="middle" fontSize="9" fontWeight="900" fill="#ffffff">3</text>

      {/* انقطاع موهو */}
      <line x1="14" y1="96" x2="406" y2="96" stroke="#b91c1c" strokeWidth="1.8" strokeDasharray="5 3" />
      <text x="394" y="92" textAnchor="end" fontSize="8" fontWeight="900" fill="#b91c1c" direction="rtl">
        انقطاع موهو (10 Km)
      </text>

      {/* الرداء والغرفة الماغماتية */}
      <rect x="14" y="96" width="392" height="114" fill="#fed7aa" stroke="#ea580c" strokeWidth="1" />
      <path d="M164 140 Q210 72 256 140 Q210 172 164 140 Z" fill="#ef4444" stroke="#991b1b" strokeWidth="1.6" />
      <circle cx="210" cy="126" r="10" fill="#ffffff" />
      <text x="210" y="130" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#b91c1c">4</text>

      {/* خط 1300°C */}
      <path d="M14 196 Q140 184 210 104 Q280 184 406 196" fill="none" stroke="#991b1b" strokeWidth="2" strokeDasharray="6 3" />
      <text x="342" y="190" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#7f1d1d">1300°C</text>

      {/* بقية الأرقام 5..8 */}
      <circle cx="90" cy="128" r="9" fill="#1e5a40" />
      <text x="90" y="131.5" textAnchor="middle" fontSize="9" fontWeight="900" fill="#ffffff">5</text>
      <circle cx="90" cy="176" r="9" fill="#0f766e" />
      <text x="90" y="179.5" textAnchor="middle" fontSize="9" fontWeight="900" fill="#ffffff">6</text>
      <circle cx="210" cy="186" r="9" fill="#b91c1c" />
      <text x="210" y="189.5" textAnchor="middle" fontSize="9" fontWeight="900" fill="#ffffff">7</text>
      <circle cx="330" cy="134" r="9" fill="#0f766e" />
      <text x="330" y="137.5" textAnchor="middle" fontSize="9" fontWeight="900" fill="#ffffff">8</text>
    </svg>
  );
}

export function SchemaSubduction2019() {
  return (
    <svg
      viewBox="0 0 420 220"
      className="w-full"
      style={{ direction: 'ltr' }}
      role="img"
      aria-label="وثيقة التمرين 1 (بكالوريا 2019 م2): منطقة الغوص والبركان الانفجاري مع البيانات المرقمة 1 إلى 8 وأسهم تحرير الماء"
    >
      <rect x="0" y="0" width="420" height="220" rx="10" fill="#fbfaf5" />
      {/* المحيط (يسار) */}
      <rect x="12" y="24" width="166" height="36" fill="#dbeafe" />
      {/* القارة والبركان الانفجاري (يمين) */}
      <path d="M178 60 L216 40 L264 40 L286 14 L308 40 L408 40 V96 H178 Z" fill="#d6d3d1" stroke="#57534e" strokeWidth="1.4" />
      <text x="346" y="28" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#991b1b" direction="rtl">
        بركان انفجاري
      </text>
      <circle cx="286" cy="34" r="9" fill="#b91c1c" />
      <text x="286" y="37.5" textAnchor="middle" fontSize="9" fontWeight="900" fill="#ffffff">1</text>

      {/* الصفيحة الغائصة */}
      <path d="M12 60 H164 L268 188 L234 206 L138 92 H12 Z" fill="#94a3b8" stroke="#334155" strokeWidth="1.6" />
      <circle cx="76" cy="76" r="9" fill="#1e5a40" />
      <text x="76" y="79.5" textAnchor="middle" fontSize="9" fontWeight="900" fill="#ffffff">2</text>
      <circle cx="152" cy="54" r="9" fill="#0f766e" />
      <text x="152" y="57.5" textAnchor="middle" fontSize="9" fontWeight="900" fill="#ffffff">3</text>

      {/* أسهم H2O والانصهار الجزئي */}
      <path d="M210 132 L254 114 M228 152 L272 134" stroke="#2563eb" strokeWidth="2.2" />
      <text x="228" y="114" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#1d4ed8">H₂O</text>
      <ellipse cx="286" cy="126" rx="28" ry="18" fill="#fca5a5" stroke="#b91c1c" strokeWidth="1.5" />
      <circle cx="286" cy="126" r="9" fill="#b91c1c" />
      <text x="286" y="129.5" textAnchor="middle" fontSize="9" fontWeight="900" fill="#ffffff">5</text>
      <path d="M286 108 L286 46" stroke="#dc2626" strokeWidth="2.4" strokeDasharray="4 2" />

      {/* بقية الأرقام 4، 6، 7، 8 */}
      <circle cx="352" cy="68" r="9" fill="#1e5a40" />
      <text x="352" y="71.5" textAnchor="middle" fontSize="9" fontWeight="900" fill="#ffffff">4</text>
      <circle cx="352" cy="126" r="9" fill="#0f766e" />
      <text x="352" y="129.5" textAnchor="middle" fontSize="9" fontWeight="900" fill="#ffffff">6</text>
      <circle cx="192" cy="164" r="9" fill="#1e5a40" />
      <text x="192" y="167.5" textAnchor="middle" fontSize="9" fontWeight="900" fill="#ffffff">7</text>
      <circle cx="96" cy="160" r="9" fill="#92400e" />
      <text x="96" y="163.5" textAnchor="middle" fontSize="9" fontWeight="900" fill="#ffffff">8</text>
    </svg>
  );
}

export function renderSchemaBacOfficiel(schemaId?: string) {
  switch (schemaId) {
    case 'albumine-2026-1':
      return <SchemaAlbumine2026 />;
    case 'sirt1-p53-2026-1':
      return <SchemaSirt1P532026 />;
    case 'sirt1-rsv-2026-1':
      return <SchemaSirt1Rsv2026 />;
    case 'atrazine-psii-2026-1':
      return <SchemaAtrazinePsii2026 />;
    case 'asic1a-pctx1-2026-2':
      return <SchemaAsic1aPctx12026 />;
    case 'atva-bbb-2026-2':
      return <SchemaAtvaBbb2026 />;
    case 'rip-arn-2025-1':
      return <SchemaRipArn2025 />;
    case 'glycolyse-2025-2':
      return <SchemaGlycolyse2025 />;
    case 'vih-lt4-2024-1':
      return <SchemaVihLt42024 />;
    case 'traduction-2024-2':
      return <SchemaTraduction2024 />;
    case 'membrane-2022-1':
      return <SchemaMembrane2022 />;
    case 'synapses-circuit-2022-1':
      return <SchemaSynapsesCircuit2022 />;
    case 'synapses-mol-2022-1':
      return <SchemaSynapsesMol2022 />;
    case 'repos-2022-2':
      return <SchemaRepos2022 />;
    case 'synthese-2021-1':
      return <SchemaSynthese2021 />;
    case 'immunite-2021-2':
      return <SchemaImmunite2021 />;
    case 'terre-2020-1':
      return <SchemaTerre2020 />;
    case 'cmh-2020-2':
      return <SchemaCmh2020 />;
    case 'dorsale-2019-1':
      return <SchemaDorsale2019 />;
    case 'subduction-2019-2':
      return <SchemaSubduction2019 />;
    case 'schema-z-psii-d1-2026':
      return <SchemaZPsiiD12026 />;
    case 'abeta-sang-cerveau-2026':
      return <SchemaAbetaSangCerveau2026 />;
    case 'pyrenoide-diatomee-2025':
      return <SchemaPyrenoideDiatomee2025 />;
    case 'flux-pyrenoide-co2-2025':
      return <SchemaFluxPyrenoideCo22025 />;
    case 'ado-a1r-mtb-2025':
      return <SchemaAdoA1rMtb2025 />;
    case 'canal-na-scn1a-2024':
      return <SchemaCanalNaScn1a2024 />;
    case 'p53-cycle-cellulaire-2024':
      return <SchemaP53CycleCellulaire2024 />;
    case 'p53-arg249-adn-2024':
      return <SchemaP53Arg249Adn2024 />;
    case 'rubisco-ca1p-2024':
      return <SchemaRubiscoCa1p2024 />;
    case 'phagocytose-spa-2024':
      return <SchemaPhagocytoseSpa2024 />;
    case 'spa-fc-blocage-2024':
      return <SchemaSpaFcBlocage2024 />;
    case 'tyr-arnt-ml901-2023':
      return <SchemaTyrArntMl9012023 />;
    case 'aromatase-estradiol-2023':
      return <SchemaAromataseEstradiol2023 />;
    case 'quercetine-aromatase-2023':
      return <SchemaQuercetineAromatase2023 />;
    case 'perforine-ltc-membrane-2023':
      return <SchemaPerforineLtcMembrane2023 />;
    case 'psii-dcmu-2023':
      return <SchemaPsiiDcmu2023 />;
    default:
      return null;
  }
}
