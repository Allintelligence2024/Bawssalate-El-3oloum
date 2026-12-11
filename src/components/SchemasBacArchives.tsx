// رسوم تخطيطية أصلية عالية التباين لأرشيف البكالوريا الرسمية (2013–2018 + 2017 الاستثنائية).
// كلّ رسم يعمل 100% دون اتّصال، بعرض متجاوب 390px، دون كشف الإجابات المطلوبة في التعليمة (الأرقام والرموز تبقى كما في الورقة).

function Cadre({ titre, ariaLabel, children }: { titre?: string; ariaLabel: string; children: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 420 216"
      className="w-full"
      style={{ direction: 'ltr' }}
      role="img"
      aria-label={ariaLabel}
    >
      <rect x="0" y="0" width="420" height="216" rx="10" fill="#fbfaf5" />
      {titre && (
        <text x="210" y="22" textAnchor="middle" fontSize="9.4" fontWeight="900" fill="#1e5a40" direction="rtl">
          {titre}
        </text>
      )}
      {children}
    </svg>
  );
}

function SchemaIntegration2018() {
  return (
    <Cadre titre="الإدماج العصبي — تجميع زمني وفضائي على العصبون المحرّك" ariaLabel="عصبون محرك يستقبل رسائل متقاربة زمنيا ومتزامنة فضائيا">
      <rect x="14" y="32" width="188" height="172" rx="8" fill="#eef6f0" stroke="#b9d6c2" strokeWidth="1.2" />
      <text x="108" y="48" textAnchor="middle" fontSize="8.8" fontWeight="900" fill="#1e5a40" direction="rtl">الحالة 1: تجميع زمني (نفس المشبك)</text>
      <path d="M26 98 H74" stroke="#1e5a40" strokeWidth="2.8" />
      <ellipse cx="114" cy="98" rx="34" ry="26" fill="#ffffff" stroke="#1e5a40" strokeWidth="2" />
      <text x="114" y="102" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#1e5a40">SI</text>
      <path d="M148 98 H192" stroke="#1e5a40" strokeWidth="3" />
      <rect x="26" y="140" width="164" height="52" rx="6" fill="#ffffff" stroke="#d6dfd8" strokeWidth="1.2" />
      <path d="M34 180 h18 l6 -14 l6 14 h4 l8 -26 l8 26 h20 l8 -12 l8 12 h62" fill="none" stroke="#1e5a40" strokeWidth="2" />
      <text x="108" y="153" textAnchor="middle" fontSize="7.6" fontWeight="800" fill="#475569">PPSE + PPSE ≥ عتبة → PA</text>

      <rect x="218" y="32" width="188" height="172" rx="8" fill="#fefcf6" stroke="#e2d9c5" strokeWidth="1.2" />
      <text x="312" y="48" textAnchor="middle" fontSize="8.8" fontWeight="900" fill="#92400e" direction="rtl">الحالة 2: تجميع فضائي (عدّة مشابك)</text>
      <path d="M230 78 L280 92 M230 100 H280 M230 122 L280 108" stroke="#0f766e" strokeWidth="2.4" />
      <ellipse cx="314" cy="100" rx="32" ry="26" fill="#ffffff" stroke="#0f766e" strokeWidth="2" />
      <text x="314" y="104" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#0f766e">SI</text>
      <path d="M346 100 H394" stroke="#0f766e" strokeWidth="3" />
      <rect x="230" y="140" width="164" height="52" rx="6" fill="#ffffff" stroke="#d6dfd8" strokeWidth="1.2" />
      <text x="312" y="162" textAnchor="middle" fontSize="8" fontWeight="800" fill="#0f766e">Σ(PPSE + PPSI) ≥ عتبة → PA</text>
      <text x="312" y="180" textAnchor="middle" fontSize="7.6" fontWeight="700" fill="#b91c1c">Σ &lt; عتبة → كمون راحة (−70 mV)</text>
    </Cadre>
  );
}

function SchemaAbo2018() {
  return (
    <Cadre titre="الأصل الوراثي للمؤشّرات الغشائية في نظام ABO (الصبغي 9)" ariaLabel="الصبغي 9 بأليلات IA وIB وiO وتركيب المستضدات H وA وB">
      <rect x="292" y="38" width="114" height="162" rx="8" fill="#eef6f0" stroke="#1e5a40" strokeWidth="1.4" />
      <text x="349" y="56" textAnchor="middle" fontSize="9" fontWeight="900" fill="#1e5a40">الصبغي 9</text>
      <rect x="308" y="68" width="82" height="28" rx="6" fill="#1e5a40" />
      <text x="349" y="86" textAnchor="middle" fontSize="9" fontWeight="900" fill="#ffffff">IA → إنزيم A</text>
      <rect x="308" y="108" width="82" height="28" rx="6" fill="#0f766e" />
      <text x="349" y="126" textAnchor="middle" fontSize="9" fontWeight="900" fill="#ffffff">IB → إنزيم B</text>
      <rect x="308" y="148" width="82" height="28" rx="6" fill="#64748b" />
      <text x="349" y="166" textAnchor="middle" fontSize="8.8" fontWeight="900" fill="#ffffff">iO → لا إنزيم</text>

      <rect x="14" y="38" width="262" height="162" rx="8" fill="#ffffff" stroke="#d6dfd8" strokeWidth="1.4" />
      <text x="145" y="56" textAnchor="middle" fontSize="9" fontWeight="900" fill="#92400e" direction="rtl">
        سلسلة سكرية قاعدية = المستضد H
      </text>
      {[
        { y: 78, lbl: 'الزمرة A', detail: 'المستضد H + N-أستيل غلاكتوزامين', col: '#1e5a40' },
        { y: 112, lbl: 'الزمرة B', detail: 'المستضد H + غلاكتوز', col: '#0f766e' },
        { y: 146, lbl: 'الزمرة AB', detail: 'المؤشّر A + المؤشّر B معًا', col: '#b45309' },
        { y: 180, lbl: 'الزمرة O', detail: 'المستضد H فقط (دون سكر طرفي)', col: '#64748b' },
      ].map((r) => (
        <g key={r.lbl}>
          <rect x="196" y={r.y - 13} width="70" height="24" rx="5" fill={r.col} />
          <text x="231" y={r.y + 3} textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#ffffff" direction="rtl">{r.lbl}</text>
          <text x="186" y={r.y + 3} textAnchor="end" fontSize="8.2" fontWeight="800" fill="#334155" direction="rtl">{r.detail}</text>
        </g>
      ))}
    </Cadre>
  );
}

function SchemaCellule2017() {
  return (
    <Cadre titre="خلية حقيقية النواة — المرحلتان (أ) و(ب) والبيانات المرقّمة 1 إلى 8" ariaLabel="رسم لخلية حقيقية النواة ببيانات مرقمة من 1 إلى 8 والمرحلتين أ وب">
      <rect x="14" y="34" width="392" height="170" rx="18" fill="#eef6f0" stroke="#1e5a40" strokeWidth="2" />
      {/* وعاء دموي 1 + أحماض أمينية 2 */}
      <rect x="24" y="48" width="52" height="140" rx="10" fill="#fee2e2" stroke="#b91c1c" strokeWidth="1.5" />
      <circle cx="50" cy="82" r="10" fill="#b91c1c" /><text x="50" y="86" textAnchor="middle" fontSize="9" fontWeight="900" fill="#ffffff">1</text>
      <circle cx="96" cy="126" r="10" fill="#d97706" /><text x="96" y="130" textAnchor="middle" fontSize="9" fontWeight="900" fill="#ffffff">2</text>

      {/* النواة والمرحلة (أ) + 7 */}
      <ellipse cx="322" cy="118" rx="70" ry="58" fill="#d7ebde" stroke="#1e5a40" strokeWidth="1.8" strokeDasharray="5 3" />
      <text x="322" y="86" textAnchor="middle" fontSize="9.2" fontWeight="900" fill="#1e5a40" direction="rtl">المرحلة (أ)</text>
      <circle cx="348" cy="122" r="10" fill="#1e5a40" /><text x="348" y="126" textAnchor="middle" fontSize="9" fontWeight="900" fill="#ffffff">7</text>

      {/* خروج 3 */}
      <path d="M286 122 H166" stroke="#0f766e" strokeWidth="3" />
      <circle cx="242" cy="108" r="10" fill="#0f766e" /><text x="242" y="112" textAnchor="middle" fontSize="9" fontWeight="900" fill="#ffffff">3</text>

      {/* ش هـ 4 + المرحلة (ب) + 5، 8، 6 */}
      <rect x="122" y="62" width="100" height="122" rx="10" fill="#ffffff" stroke="#1e5a40" strokeWidth="1.4" />
      <text x="172" y="78" textAnchor="middle" fontSize="8.8" fontWeight="900" fill="#0f766e" direction="rtl">المرحلة (ب)</text>
      <circle cx="206" cy="168" r="10" fill="#475569" /><text x="206" y="172" textAnchor="middle" fontSize="9" fontWeight="900" fill="#ffffff">4</text>
      <ellipse cx="166" cy="104" rx="22" ry="12" fill="#d7ebde" stroke="#1e5a40" strokeWidth="1.4" />
      <text x="166" y="108" textAnchor="middle" fontSize="9" fontWeight="900" fill="#1e5a40">5</text>
      <ellipse cx="166" cy="134" rx="18" ry="8" fill="#fef3c7" stroke="#b45309" strokeWidth="1.4" />
      <text x="166" y="137" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#92400e">8</text>
      <path d="M166 92 C160 80, 142 78, 136 92" fill="none" stroke="#b91c1c" strokeWidth="2.4" />
      <circle cx="136" cy="104" r="9.5" fill="#b91c1c" /><text x="136" y="108" textAnchor="middle" fontSize="9" fontWeight="900" fill="#ffffff">6</text>
    </Cadre>
  );
}

function SchemaCellules20172() {
  return (
    <Cadre titre="الخلية (أ) بالعضية (ص) والخلية (ب) بالعضية (س)" ariaLabel="مقارنة الخلية أ بالعضية ص التي تستقبل الضوء والخلية ب بالعضية س التي تستهلك O2">
      <rect x="218" y="34" width="188" height="170" rx="10" fill="#eef6f0" stroke="#1e5a40" strokeWidth="1.8" />
      <text x="312" y="52" textAnchor="middle" fontSize="9.4" fontWeight="900" fill="#1e5a40" direction="rtl">الخلية (أ)</text>
      <ellipse cx="312" cy="116" rx="58" ry="34" fill="#d7ebde" stroke="#1e5a40" strokeWidth="2" />
      <text x="312" y="114" textAnchor="middle" fontSize="10" fontWeight="900" fill="#14532d" direction="rtl">العضية (ص)</text>
      <text x="312" y="130" textAnchor="middle" fontSize="8" fontWeight="800" fill="#1e5a40">ضوء + CO₂ + H₂O</text>
      <text x="312" y="178" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#0f766e">O₂ + مادة عضوية</text>

      <rect x="14" y="34" width="188" height="170" rx="10" fill="#fef3e8" stroke="#b45309" strokeWidth="1.8" />
      <text x="108" y="52" textAnchor="middle" fontSize="9.4" fontWeight="900" fill="#9a3412" direction="rtl">الخلية (ب)</text>
      <ellipse cx="108" cy="116" rx="58" ry="34" fill="#fde68a" stroke="#b45309" strokeWidth="2" />
      <text x="108" y="114" textAnchor="middle" fontSize="10" fontWeight="900" fill="#78350f" direction="rtl">العضية (س)</text>
      <text x="108" y="130" textAnchor="middle" fontSize="8" fontWeight="800" fill="#9a3412">مادة عضوية + O₂</text>
      <text x="108" y="178" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#b91c1c">CO₂ + H₂O + طاقة (ATP)</text>
    </Cadre>
  );
}

function SchemaBioenerg2017x() {
  return (
    <Cadre titre="التحويلان الطاقويان (أ) و(ب) والعناصر المرقّمة من 1 إلى 8" ariaLabel="مخطط التكامل بين الصانعة الخضراء والميتوكوندري بالعناصر المرقمة 1 إلى 8">
      <rect x="242" y="42" width="162" height="148" rx="12" fill="#eef6f0" stroke="#1e5a40" strokeWidth="2" />
      <text x="323" y="64" textAnchor="middle" fontSize="9.4" fontWeight="900" fill="#1e5a40" direction="rtl">التحويل (أ)</text>
      <text x="323" y="80" textAnchor="middle" fontSize="8" fontWeight="800" fill="#475569" direction="rtl">(الصانعة الخضراء)</text>

      <rect x="16" y="42" width="162" height="148" rx="12" fill="#fef3e8" stroke="#b45309" strokeWidth="2" />
      <text x="97" y="64" textAnchor="middle" fontSize="9.4" fontWeight="900" fill="#9a3412" direction="rtl">التحويل (ب)</text>
      <text x="97" y="80" textAnchor="middle" fontSize="8" fontWeight="800" fill="#475569" direction="rtl">(الميتوكوندري + الهيولى)</text>

      {[
        { x: 386, y: 112, n: '3' },
        { x: 210, y: 74, n: '4' },
        { x: 210, y: 102, n: '5' },
        { x: 210, y: 146, n: '1' },
        { x: 210, y: 174, n: '2' },
        { x: 132, y: 118, n: '7' },
        { x: 56, y: 118, n: '6' },
        { x: 56, y: 162, n: '8' },
      ].map((p) => (
        <g key={p.n}>
          <circle cx={p.x} cy={p.y} r="10.5" fill="#1e5a40" />
          <text x={p.x} y={p.y + 3.5} textAnchor="middle" fontSize="9.2" fontWeight="900" fill="#ffffff">{p.n}</text>
        </g>
      ))}
      <path d="M242 88 H182 M178 160 H238" stroke="#1e5a40" strokeWidth="2" />
    </Cadre>
  );
}

function SchemaReflexe2017x() {
  return (
    <Cadre titre="التسلسل العصبوني في المنعكس العضلي — المشابك S1 وS2 وS3" ariaLabel="مسار العصبون الحسي والمشابك S1 وS2 وS3 مع العضلتين الباسطة والقابضة">
      <rect x="14" y="34" width="392" height="170" rx="10" fill="#eef6f0" stroke="#c8dfd0" strokeWidth="1.2" />
      <rect x="292" y="54" width="102" height="32" rx="6" fill="#1e5a40" />
      <text x="343" y="74" textAnchor="middle" fontSize="8.6" fontWeight="900" fill="#ffffff" direction="rtl">عصبون حسّي (PA)</text>

      <path d="M292 70 H196 M244 70 V142 H214" stroke="#1e5a40" strokeWidth="2.6" fill="none" />
      <circle cx="192" cy="70" r="12" fill="#d7ebde" stroke="#1e5a40" strokeWidth="1.8" />
      <text x="192" y="74" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#1e5a40">S1</text>
      <path d="M180 70 H120" stroke="#1e5a40" strokeWidth="2.6" />
      <rect x="24" y="54" width="96" height="32" rx="6" fill="#ffffff" stroke="#1e5a40" strokeWidth="1.5" />
      <text x="72" y="74" textAnchor="middle" fontSize="8.4" fontWeight="900" fill="#1e5a40" direction="rtl">العضلة الباسطة</text>

      <circle cx="212" cy="142" r="12" fill="#fef3c7" stroke="#b45309" strokeWidth="1.8" />
      <text x="212" y="146" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#92400e">S2</text>
      <rect x="148" y="128" width="50" height="28" rx="6" fill="#fee2e2" stroke="#b91c1c" strokeWidth="1.4" />
      <text x="173" y="146" textAnchor="middle" fontSize="8" fontWeight="900" fill="#991b1b" direction="rtl">جامع</text>
      <circle cx="132" cy="142" r="12" fill="#fee2e2" stroke="#b91c1c" strokeWidth="1.8" />
      <text x="132" y="146" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#991b1b">S3</text>
      <rect x="24" y="126" width="94" height="32" rx="6" fill="#ffffff" stroke="#b91c1c" strokeWidth="1.5" />
      <text x="71" y="146" textAnchor="middle" fontSize="8.4" fontWeight="900" fill="#991b1c" direction="rtl">العضلة القابضة</text>
      <text x="210" y="190" textAnchor="middle" fontSize="8.2" fontWeight="800" fill="#334155" direction="rtl">
        تسجيلات: <tspan direction="ltr" unicodeBidi="isolate">PA</tspan> · <tspan direction="ltr" unicodeBidi="isolate">PPSE (S1, S2)</tspan> · <tspan direction="ltr" unicodeBidi="isolate">PPSI (S3)</tspan>
      </text>
    </Cadre>
  );
}

function SchemaPolysome2016() {
  return (
    <Cadre titre="الوثيقة 1 — الشكل (أ): متعدد الريبوزوم · الشكل (ب): نموذج ARNt (البيانات 1–5)" ariaLabel="متعدد الريبوزوم ونموذج ARNt بالأرقام 1 إلى 5">
      <rect x="214" y="34" width="194" height="170" rx="8" fill="#eef6f0" stroke="#b9d6c2" strokeWidth="1.2" />
      <text x="311" y="52" textAnchor="middle" fontSize="9" fontWeight="900" fill="#1e5a40" direction="rtl">الشكل (أ)</text>
      <line x1="230" y1="120" x2="394" y2="120" stroke="#0f766e" strokeWidth="3" />
      {[254, 294, 334, 374].map((x, idx) => (
        <g key={x}>
          <circle cx={x} cy="120" r="11" fill="#1e5a40" />
          <path d={`M${x} 109 Q${x - 6} ${96 - idx * 8} ${x + 6} ${82 - idx * 8}`} fill="none" stroke="#b45309" strokeWidth="2.2" />
        </g>
      ))}
      <circle cx="294" cy="148" r="10" fill="#1e5a40" /><text x="294" y="152" textAnchor="middle" fontSize="9" fontWeight="900" fill="#ffffff">1</text>
      <circle cx="358" cy="148" r="10" fill="#0f766e" /><text x="358" y="152" textAnchor="middle" fontSize="9" fontWeight="900" fill="#ffffff">2</text>

      <rect x="14" y="34" width="188" height="170" rx="8" fill="#ffffff" stroke="#d6dfd8" strokeWidth="1.2" />
      <text x="108" y="52" textAnchor="middle" fontSize="9" fontWeight="900" fill="#1e5a40" direction="rtl">الشكل (ب)</text>
      <path d="M100 66 V108 C72 108 72 132 100 132 V164 C100 176 116 176 116 164 V132 C144 132 144 108 116 108 V66" fill="none" stroke="#1e5a40" strokeWidth="3" />
      <circle cx="108" cy="68" r="9.5" fill="#b45309" /><text x="108" y="72" textAnchor="middle" fontSize="8.8" fontWeight="900" fill="#ffffff">4</text>
      <circle cx="108" cy="108" r="9.5" fill="#475569" /><text x="108" y="112" textAnchor="middle" fontSize="8.8" fontWeight="900" fill="#ffffff">3</text>
      <circle cx="108" cy="178" r="9.5" fill="#b91c1c" /><text x="108" y="182" textAnchor="middle" fontSize="8.8" fontWeight="900" fill="#ffffff">5</text>
    </Cadre>
  );
}

function SchemaLtc2016() {
  return (
    <Cadre titre="الوثيقة 1 — الخلية اللمفاوية (س) والعناصر (ج) في تماس مع خلية مصابة" ariaLabel="خلية لمفاوية س تحرر العناصر ج تجاه خلية مصابة">
      <rect x="14" y="34" width="392" height="170" rx="10" fill="#eef6f0" stroke="#c8dfd0" strokeWidth="1.2" />
      <circle cx="304" cy="118" r="56" fill="#d7ebde" stroke="#1e5a40" strokeWidth="2.2" />
      <text x="304" y="112" textAnchor="middle" fontSize="10" fontWeight="900" fill="#1e5a40" direction="rtl">الخلية (س)</text>
      <circle cx="268" cy="136" r="8" fill="#b91c1c" /><circle cx="284" cy="144" r="8" fill="#b91c1c" />
      <text x="276" y="166" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#b91c1c" direction="rtl">العناصر (ج)</text>

      <rect x="206" y="102" width="44" height="32" rx="6" fill="#fef3c7" stroke="#b45309" strokeWidth="1.5" strokeDasharray="3 2" />
      <text x="228" y="122" textAnchor="middle" fontSize="8" fontWeight="900" fill="#92400e" direction="rtl">جزء مؤطّر</text>

      <ellipse cx="118" cy="118" rx="74" ry="56" fill="#fee2e2" stroke="#b91c1c" strokeWidth="2" />
      <text x="118" y="114" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#991b1b" direction="rtl">خلية مصابة</text>
      <text x="118" y="132" textAnchor="middle" fontSize="8" fontWeight="800" fill="#7f1d1d" direction="rtl">ثقوب غشائية ← انحلال</text>
    </Cadre>
  );
}

function SchemaChloroplasteArchive({ numerote }: { numerote: '2016-2' | '2013-2' }) {
  return (
    <Cadre
      titre={
        numerote === '2016-2'
          ? 'الوثيقة 1 — عضية خلوية بالمجهر الإلكتروني (البيانات المرقّمة 1 إلى 4)'
          : 'الوثيقة 1 (ب) — عضية خلوية من نبات معرّض للضوء (البيانات 1–4 والعنصر س)'
      }
      ariaLabel="صانعة خضراء ببيانات مرقمة من 1 إلى 4"
    >
      <ellipse cx="210" cy="118" rx="164" ry="74" fill="#eef6f0" stroke="#1e5a40" strokeWidth="3.5" />
      <ellipse cx="210" cy="118" rx="154" ry="64" fill="#d7ebde" stroke="#1e5a40" strokeWidth="1.4" />
      {/* كييسات */}
      {[124, 210, 296].map((x) => (
        <g key={x}>
          <rect x={x - 24} y="88" width="48" height="10" rx="4" fill="#1e5a40" />
          <rect x={x - 24} y="102" width="48" height="10" rx="4" fill="#1e5a40" />
          <rect x={x - 24} y="116" width="48" height="10" rx="4" fill="#1e5a40" />
          <rect x={x - 24} y="130" width="48" height="10" rx="4" fill="#1e5a40" />
        </g>
      ))}
      <line x1="148" y1="112" x2="186" y2="112" stroke="#1e5a40" strokeWidth="2.4" />
      <line x1="234" y1="112" x2="272" y2="112" stroke="#1e5a40" strokeWidth="2.4" />
      {/* حبيبة نشاء */}
      <ellipse cx="256" cy="154" rx="22" ry="12" fill="#fef3c7" stroke="#b45309" strokeWidth="1.5" />
      {numerote === '2016-2' ? (
        <>
          <circle cx="124" cy="72" r="10" fill="#0f766e" /><text x="124" y="76" textAnchor="middle" fontSize="9" fontWeight="900" fill="#ffffff">1</text>
          <circle cx="170" cy="154" r="10" fill="#0f766e" /><text x="170" y="158" textAnchor="middle" fontSize="9" fontWeight="900" fill="#ffffff">2</text>
          <circle cx="348" cy="70" r="10" fill="#0f766e" /><text x="348" y="74" textAnchor="middle" fontSize="9" fontWeight="900" fill="#ffffff">3</text>
          <circle cx="256" cy="154" r="10" fill="#b45309" /><text x="256" y="158" textAnchor="middle" fontSize="9" fontWeight="900" fill="#ffffff">4</text>
        </>
      ) : (
        <>
          <circle cx="348" cy="70" r="10" fill="#0f766e" /><text x="348" y="74" textAnchor="middle" fontSize="9" fontWeight="900" fill="#ffffff">1</text>
          <circle cx="124" cy="72" r="10" fill="#0f766e" /><text x="124" y="76" textAnchor="middle" fontSize="9" fontWeight="900" fill="#ffffff">2</text>
          <circle cx="170" cy="154" r="10" fill="#0f766e" /><text x="170" y="158" textAnchor="middle" fontSize="9" fontWeight="900" fill="#ffffff">3</text>
          <circle cx="254" cy="96" r="10" fill="#0f766e" /><text x="254" y="100" textAnchor="middle" fontSize="9" fontWeight="900" fill="#ffffff">4</text>
          <circle cx="256" cy="154" r="10" fill="#b45309" /><text x="256" y="158" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#ffffff">س</text>
        </>
      )}
    </Cadre>
  );
}

function SchemaEnzSite2015() {
  return (
    <Cadre titre="الوثيقة 1 — الموقع الفعّال للإنزيم في غياب الركيزة (أ) وفي وجودها (ب)" ariaLabel="التكامل المحفز بين الموقع الفعال والركيزة بأحماض أمينية His69 Glu72 Arg145 His196 Tyr248 Glu270">
      <rect x="216" y="34" width="190" height="170" rx="8" fill="#eef6f0" stroke="#b9d6c2" strokeWidth="1.3" />
      <text x="311" y="52" textAnchor="middle" fontSize="9" fontWeight="900" fill="#1e5a40" direction="rtl">الشكل (أ): غياب الركيزة</text>
      <path d="M244 92 Q311 168 378 92" fill="none" stroke="#1e5a40" strokeWidth="3.5" />
      <text x="256" y="88" fontSize="7.4" fontWeight="800" fill="#14532d">His69 · Glu72</text>
      <text x="311" y="152" textAnchor="middle" fontSize="7.4" fontWeight="800" fill="#14532d">Arg145 · His196</text>
      <text x="368" y="88" textAnchor="end" fontSize="7.4" fontWeight="800" fill="#14532d">Tyr248 · Glu270</text>
      <text x="311" y="186" textAnchor="middle" fontSize="8" fontWeight="800" fill="#475569" direction="rtl">أحماض متباعدة</text>

      <rect x="14" y="34" width="190" height="170" rx="8" fill="#fefcf6" stroke="#d97706" strokeWidth="1.3" />
      <text x="109" y="52" textAnchor="middle" fontSize="9" fontWeight="900" fill="#92400e" direction="rtl">الشكل (ب): وجود الركيزة</text>
      <path d="M52 96 Q109 156 166 96" fill="none" stroke="#0f766e" strokeWidth="3.5" />
      <rect x="82" y="84" width="54" height="28" rx="8" fill="#fde68a" stroke="#b45309" strokeWidth="1.6" />
      <text x="109" y="102" textAnchor="middle" fontSize="8.8" fontWeight="900" fill="#78350f">الركيزة S</text>
      <text x="109" y="186" textAnchor="middle" fontSize="8" fontWeight="800" fill="#0f766e" direction="rtl">تقارب الأحماض نحو الركيزة</text>
    </Cadre>
  );
}

function SchemaArnTrad2015() {
  return (
    <Cadre titre="الوثيقة 2 — المرحلتان (أ) و(ب) والعناصر (س، ع، ص، ل)" ariaLabel="المرحلتان أ وب من التعبير المورثي بالعناصر س وع وص ول">
      <rect x="218" y="34" width="188" height="170" rx="8" fill="#eef6f0" stroke="#b9d6c2" strokeWidth="1.3" />
      <text x="312" y="52" textAnchor="middle" fontSize="9" fontWeight="900" fill="#1e5a40" direction="rtl">الشكل (أ)</text>
      <rect x="236" y="70" width="152" height="28" rx="6" fill="#1e5a40" />
      <text x="312" y="88" textAnchor="middle" fontSize="9" fontWeight="900" fill="#ffffff">البنية (س): GCA GCG TTT...</text>
      <path d="M312 100 V132" stroke="#1e5a40" strokeWidth="2.4" />
      <rect x="236" y="136" width="152" height="28" rx="6" fill="#0f766e" />
      <text x="312" y="154" textAnchor="middle" fontSize="9" fontWeight="900" fill="#ffffff">البنية (ع): GCA GCG UUU...</text>

      <rect x="14" y="34" width="190" height="170" rx="8" fill="#ffffff" stroke="#d6dfd8" strokeWidth="1.3" />
      <text x="109" y="52" textAnchor="middle" fontSize="9" fontWeight="900" fill="#0f766e" direction="rtl">الشكل (ب)</text>
      <ellipse cx="109" cy="126" rx="52" ry="30" fill="#d7ebde" stroke="#1e5a40" strokeWidth="2" />
      <text x="109" y="130" textAnchor="middle" fontSize="10" fontWeight="900" fill="#1e5a40">العنصر (ل)</text>
      <line x1="28" y1="150" x2="190" y2="150" stroke="#0f766e" strokeWidth="3" />
      <rect x="86" y="68" width="46" height="24" rx="6" fill="#fef3c7" stroke="#b45309" strokeWidth="1.5" />
      <text x="109" y="84" textAnchor="middle" fontSize="9" fontWeight="900" fill="#92400e">العنصر (ص)</text>
    </Cadre>
  );
}

function SchemaMitoMem2014() {
  return (
    <Cadre titre="الوثيقة 1 (أ) — البنية الجزيئية لغشاء الميتوكوندري (البيانات 1 إلى 5)" ariaLabel="بنية الغشاء الخارجي والداخلي للميتوكوندري بالأرقام 1 إلى 5">
      <rect x="24" y="42" width="372" height="24" rx="5" fill="#d7ebde" stroke="#1e5a40" strokeWidth="1.5" />
      <circle cx="372" cy="54" r="10" fill="#1e5a40" /><text x="372" y="58" textAnchor="middle" fontSize="9" fontWeight="900" fill="#ffffff">1</text>

      <rect x="24" y="68" width="372" height="36" fill="#fefcf6" />
      <circle cx="372" cy="86" r="10" fill="#b45309" /><text x="372" y="90" textAnchor="middle" fontSize="9" fontWeight="900" fill="#ffffff">2</text>

      <rect x="24" y="106" width="372" height="36" rx="5" fill="#d9e8dc" stroke="#0f766e" strokeWidth="2" />
      <circle cx="372" cy="124" r="10" fill="#0f766e" /><text x="372" y="128" textAnchor="middle" fontSize="9" fontWeight="900" fill="#ffffff">3</text>

      {[86, 152, 218].map((x) => (
        <rect key={x} x={x} y="100" width="32" height="48" rx="8" fill="#1e5a40" />
      ))}
      <circle cx="168" cy="124" r="10" fill="#ffffff" /><text x="168" y="128" textAnchor="middle" fontSize="9" fontWeight="900" fill="#1e5a40">5</text>

      <rect x="282" y="104" width="22" height="40" rx="5" fill="#b91c1c" />
      <circle cx="293" cy="166" r="16" fill="#dc2626" />
      <text x="293" y="170" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#ffffff">4</text>
      <text x="130" y="176" textAnchor="middle" fontSize="8.6" fontWeight="800" fill="#475569" direction="rtl">
        المادة الأساسية (الحشوة)
      </text>
    </Cadre>
  );
}

function SchemaAnticorpsArchive({ mode }: { mode: '2014-1' | '2013-1' }) {
  return (
    <Cadre
      titre={
        mode === '2014-1'
          ? 'الوثيقة 1 (أ) — بنية الجزيئة المفرزة (البيانات المرقّمة 1 إلى 8)'
          : 'الوثيقة 2 (أ) — بنية الجزيئة المناعية (البيانات المرقّمة 1 إلى 3 والجزآن أ وب)'
      }
      ariaLabel="بنية جزيئة الجسم المضاد بالأرقام"
    >
      {/* سلسلتان ثقيلتان Y */}
      <path d="M202 184 V114 L148 56 M218 184 V114 L272 56" fill="none" stroke="#1e5a40" strokeWidth="6" strokeLinecap="round" />
      {/* سلسلتان خفيفتان */}
      <path d="M174 106 L132 64 M246 106 L288 64" fill="none" stroke="#0f766e" strokeWidth="4.5" strokeLinecap="round" />
      {/* جسور كبريتية */}
      <line x1="202" y1="126" x2="218" y2="126" stroke="#d97706" strokeWidth="3" />
      <line x1="202" y1="138" x2="218" y2="138" stroke="#d97706" strokeWidth="3" />
      <line x1="164" y1="92" x2="176" y2="82" stroke="#d97706" strokeWidth="2.5" />
      <line x1="256" y1="92" x2="244" y2="82" stroke="#d97706" strokeWidth="2.5" />

      {mode === '2013-1' ? (
        <>
          <circle cx="210" cy="132" r="10" fill="#b45309" /><text x="210" y="136" textAnchor="middle" fontSize="9" fontWeight="900" fill="#ffffff">1</text>
          <circle cx="242" cy="160" r="10" fill="#1e5a40" /><text x="242" y="164" textAnchor="middle" fontSize="9" fontWeight="900" fill="#ffffff">2</text>
          <circle cx="298" cy="84" r="10" fill="#0f766e" /><text x="298" y="88" textAnchor="middle" fontSize="9" fontWeight="900" fill="#ffffff">3</text>
          <text x="82" y="76" textAnchor="middle" fontSize="8.8" fontWeight="900" fill="#b91c1c" direction="rtl">الجزء (أ)</text>
          <text x="82" y="162" textAnchor="middle" fontSize="8.8" fontWeight="900" fill="#475569" direction="rtl">الجزء (ب)</text>
        </>
      ) : (
        <>
          {[
            { x: 244, y: 158, n: '1' },
            { x: 244, y: 126, n: '2' },
            { x: 266, y: 66, n: '3' },
            { x: 304, y: 90, n: '4' },
            { x: 146, y: 108, n: '5' },
            { x: 120, y: 74, n: '6' },
            { x: 140, y: 44, n: '7' },
            { x: 210, y: 196, n: '8' },
          ].map((p) => (
            <g key={p.n}>
              <circle cx={p.x} cy={p.y} r="9.5" fill="#1e5a40" />
              <text x={p.x} y={p.y + 3.5} textAnchor="middle" fontSize="8.8" fontWeight="900" fill="#ffffff">{p.n}</text>
            </g>
          ))}
        </>
      )}
    </Cadre>
  );
}

function SchemaAcetabularia2013() {
  return (
    <Cadre titre="الوثيقة 1 — تجارب القطع والزرع (الأسيتابولاريا)" ariaLabel="تجارب القطع والزرع على طحلب الأسيتابولاريا ذي القبعة المفصصة والمجعدة">
      <rect x="216" y="34" width="190" height="170" rx="8" fill="#eef6f0" stroke="#1e5a40" strokeWidth="1.4" />
      <text x="311" y="53" textAnchor="middle" fontSize="9.8" fontWeight="900" fill="#1e5a40" direction="rtl">تجربة 1: ساق (ب) + قاعدة بنواة (أ)</text>
      <line x1="311" y1="88" x2="311" y2="156" stroke="#1e5a40" strokeWidth="4" />
      <ellipse cx="311" cy="166" rx="22" ry="12" fill="#d7ebde" stroke="#1e5a40" strokeWidth="1.6" />
      <circle cx="311" cy="166" r="5" fill="#1e5a40" />
      <path d="M276 88 Q311 60 346 88 Z" fill="#1e5a40" />
      <text x="311" y="195" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#14532d" direction="rtl">نموّ قبعة مفصّصة (نمط أ)</text>

      <rect x="14" y="34" width="190" height="170" rx="8" fill="#fef3e8" stroke="#b45309" strokeWidth="1.4" />
      <text x="109" y="53" textAnchor="middle" fontSize="9.8" fontWeight="900" fill="#9a3412" direction="rtl">تجربة 2: ساق (أ) + قاعدة بنواة (ب)</text>
      <line x1="109" y1="88" x2="109" y2="156" stroke="#b45309" strokeWidth="4" />
      <ellipse cx="109" cy="166" rx="22" ry="12" fill="#fde68a" stroke="#b45309" strokeWidth="1.6" />
      <circle cx="109" cy="166" r="5" fill="#b45309" />
      <path d="M74 88 L86 72 L98 84 L109 68 L120 84 L132 72 L144 88 Z" fill="#b45309" />
      <text x="109" y="195" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#9a3412" direction="rtl">نموّ قبعة مجعّدة (نمط ب)</text>
    </Cadre>
  );
}

export function renderSchemaBacArchive(schemaId?: string) {
  switch (schemaId) {
    case 'integration-2018-1':
      return <SchemaIntegration2018 />;
    case 'abo-2018-2':
      return <SchemaAbo2018 />;
    case 'cellule-2017-1':
      return <SchemaCellule2017 />;
    case 'cellules-2017-2':
      return <SchemaCellules20172 />;
    case 'bioenerg-2017x-1':
      return <SchemaBioenerg2017x />;
    case 'reflexe-2017x-2':
      return <SchemaReflexe2017x />;
    case 'polysome-2016-1':
      return <SchemaPolysome2016 />;
    case 'ltc-2016-1':
      return <SchemaLtc2016 />;
    case 'chloroplaste-2016-2':
      return <SchemaChloroplasteArchive numerote="2016-2" />;
    case 'chloroplaste-2013-2':
      return <SchemaChloroplasteArchive numerote="2013-2" />;
    case 'enz-site-2015-1':
      return <SchemaEnzSite2015 />;
    case 'arn-trad-2015-2':
      return <SchemaArnTrad2015 />;
    case 'mito-mem-2014-1':
      return <SchemaMitoMem2014 />;
    case 'ac-2014-1':
      return <SchemaAnticorpsArchive mode="2014-1" />;
    case 'ac-2013-1':
      return <SchemaAnticorpsArchive mode="2013-1" />;
    case 'acetabularia-2013-1':
      return <SchemaAcetabularia2013 />;
    default:
      return null;
  }
}
