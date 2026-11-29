// عارض المخططات التفاعلية (SVG) لـ «مختبر الفضول» — 7 نماذج بصرية علمية حديثة وواضحة.
// كل مخطط يتفاعل لحظيًّا مع الشرط التجريبي والمنزلق الذي يحرّكه التلميذ، مع حماية اتجاه الإحداثيات (dir="ltr").

import type { ExperienceLabo, ResultatSimulation } from '../data/laboratoireCuriosite';

interface Props {
  experience: ExperienceLabo;
  conditionId: string;
  valeurSlider: number;
  resultat: ResultatSimulation;
}

const TONS = {
  forest: {
    stroke: '#1f6f54',
    fill: '#d9eee4',
    accent: '#0f4c3a',
    badgeBg: '#e4f3ec',
    badgeText: '#144938',
  },
  gold: {
    stroke: '#b67d1b',
    fill: '#f9ecd1',
    accent: '#8a5b0c',
    badgeBg: '#fdf2da',
    badgeText: '#7a4f07',
  },
  clay: {
    stroke: '#c2463a',
    fill: '#fbe2df',
    accent: '#922920',
    badgeBg: '#fce6e3',
    badgeText: '#8f261e',
  },
};

function clampPct(v: number): number {
  return Math.max(0, Math.min(100, Number.isFinite(v) ? v : 0));
}

export default function SchemaLaboSvg({
  experience,
  conditionId,
  valeurSlider,
  resultat,
}: Props) {
  const palette = TONS[resultat.ton];
  const pctA = clampPct(resultat.valeurA);
  const pctB = clampPct(resultat.valeurB);
  const ratioSlider =
    experience.sliderMax > experience.sliderMin
      ? (valeurSlider - experience.sliderMin) / (experience.sliderMax - experience.sliderMin)
      : 0.5;

  return (
    <div
      dir="ltr"
      className="fond-schema-clair relative overflow-hidden rounded-2xl border border-line bg-[#fbfcf8] p-3"
    >
      <svg
        viewBox="0 0 560 250"
        style={{ direction: 'ltr', fontFamily: 'var(--font-sans)' }}
        role="img"
        aria-label={`مخطط تفاعلي: ${experience.titre} — ${resultat.badge}`}
        className="block h-auto w-full select-none"
      >
        <defs>
          <linearGradient id="labo-grad-a" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={palette.stroke} stopOpacity="0.28" />
            <stop offset="100%" stopColor={palette.stroke} stopOpacity="0.02" />
          </linearGradient>
          <linearGradient id="labo-grad-b" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3b7a9e" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#3b7a9e" stopOpacity="0.02" />
          </linearGradient>
          <pattern id="labo-grid" width="28" height="28" patternUnits="userSpaceOnUse">
            <path d="M 28 0 L 0 0 0 28" fill="none" stroke="#e4eadf" strokeWidth="0.8" />
          </pattern>
        </defs>

        {/* خلفية شبكية علمية نظيفة */}
        <rect x="0" y="0" width="560" height="250" rx="14" fill="#fbfcf8" />
        <rect x="12" y="12" width="536" height="226" rx="10" fill="url(#labo-grid)" opacity="0.6" />

        {/* شريط الحالة العلوي داخل المخطط */}
        <rect
          x="18"
          y="16"
          width="320"
          height="28"
          rx="14"
          fill={palette.badgeBg}
          stroke={palette.stroke}
          strokeWidth="1"
          strokeOpacity="0.4"
        />
        <circle cx="322" cy="30" r="5" fill={palette.stroke} />
        <text
          x="170"
          y="34"
          textAnchor="middle"
          fontSize="12"
          fontWeight="800"
          fill={palette.badgeText}
          style={{ direction: 'rtl', unicodeBidi: 'isolate' }}
        >
          {resultat.badge}
        </text>

        {/* مؤشّر قيمة المتغيّر المتحكّم فيه */}
        <rect
          x="356"
          y="16"
          width="186"
          height="28"
          rx="14"
          fill="#eef3eb"
          stroke="#cfdace"
          strokeWidth="1"
        />
        <text
          x="449"
          y="34"
          textAnchor="middle"
          fontSize="11.5"
          fontWeight="800"
          fill="#234135"
          style={{ direction: 'ltr', unicodeBidi: 'isolate' }}
        >
          {`${valeurSlider} ${experience.sliderUnite}`}
        </text>

        {/* 1) منحنيان متزامنان وأعمدة مقارنة */}
        {experience.visuel === 'courbe-double' && (
          <g>
            {/* محاور بيانية */}
            <line x1="56" y1="62" x2="56" y2="206" stroke="#355246" strokeWidth="2" />
            <line x1="56" y1="206" x2="352" y2="206" stroke="#355246" strokeWidth="2" />
            {[0, 50, 100].map((v) => {
              const y = 206 - (v / 100) * 130;
              return (
                <g key={v}>
                  <line
                    x1="56"
                    y1={y}
                    x2="352"
                    y2={y}
                    stroke="#d7e1d5"
                    strokeDasharray="4 4"
                    strokeWidth="1"
                  />
                  <text x="48" y={y + 4} textAnchor="end" fontSize="10" fontWeight="700" fill="#5d7268">
                    {v}
                  </text>
                </g>
              );
            })}

            {/* منحنى A */}
            {(() => {
              const yStart = 198;
              const yMid = 206 - (pctA * 0.72 * 1.3);
              const yEnd = 206 - (pctA * 1.3);
              const dLine = `M 60 ${yStart} Q 180 ${yMid} 338 ${yEnd}`;
              const dArea = `${dLine} L 338 206 L 60 206 Z`;
              const yBStart = 202;
              const yBMid = 206 - (pctB * 0.65 * 1.3);
              const yBEnd = 206 - (pctB * 1.3);
              const dLineB = `M 60 ${yBStart} Q 190 ${yBMid} 338 ${yBEnd}`;
              return (
                <>
                  <path d={dArea} fill="url(#labo-grad-a)" />
                  <path
                    d={dLine}
                    fill="none"
                    stroke={palette.stroke}
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                  <circle cx="338" cy={yEnd} r="5.5" fill={palette.stroke} stroke="#fff" strokeWidth="2" />
                  <path
                    d={dLineB}
                    fill="none"
                    stroke="#3b7a9e"
                    strokeWidth="2.8"
                    strokeDasharray="6 4"
                    strokeLinecap="round"
                  />
                  <circle cx="338" cy={yBEnd} r="4.5" fill="#3b7a9e" stroke="#fff" strokeWidth="1.5" />
                </>
              );
            })()}

            {/* عمودا القراءة المباشرة على اليمين */}
            <rect x="378" y="64" width="156" height="146" rx="12" fill="#ffffff" stroke="#dbe4d8" strokeWidth="1.2" />
            {/* شريط A */}
            <text
              x="456"
              y="88"
              textAnchor="middle"
              fontSize="11"
              fontWeight="800"
              fill={palette.accent}
              style={{ direction: 'rtl', unicodeBidi: 'isolate' }}
            >
              {resultat.labelA}
            </text>
            <rect x="394" y="96" width="124" height="14" rx="7" fill="#edf2eb" />
            <rect
              x="394"
              y="96"
              width={Math.max(8, (pctA / 100) * 124)}
              height="14"
              rx="7"
              fill={palette.stroke}
            />
            <text x="456" y="126" textAnchor="middle" fontSize="13" fontWeight="900" fill={palette.accent}>
              {`${resultat.valeurA} ${resultat.uniteA}`}
            </text>

            {/* شريط B */}
            <text
              x="456"
              y="152"
              textAnchor="middle"
              fontSize="11"
              fontWeight="800"
              fill="#2b5f7e"
              style={{ direction: 'rtl', unicodeBidi: 'isolate' }}
            >
              {resultat.labelB}
            </text>
            <rect x="394" y="160" width="124" height="14" rx="7" fill="#edf2eb" />
            <rect
              x="394"
              y="160"
              width={Math.max(8, (pctB / 100) * 124)}
              height="14"
              rx="7"
              fill="#3b7a9e"
            />
            <text x="456" y="192" textAnchor="middle" fontSize="13" fontWeight="900" fill="#2b5f7e">
              {`${resultat.valeurB} ${resultat.uniteB}`}
            </text>

            <text
              x="204"
              y="228"
              textAnchor="middle"
              fontSize="11"
              fontWeight="700"
              fill="#51685e"
              style={{ direction: 'rtl', unicodeBidi: 'isolate' }}
            >
              الزمن / تطوّر التجربة تحت الشرط المختار
            </text>
          </g>
        )}

        {/* 2) آلية خلوية / جزيئية تفاعلية */}
        {experience.visuel === 'cellule-mecanisme' && (
          <g>
            {/* غلاف الخلية أو الإنزيم */}
            <rect
              x="28"
              y="58"
              width="326"
              height="164"
              rx="22"
              fill={palette.fill}
              fillOpacity="0.45"
              stroke={palette.stroke}
              strokeWidth="2"
            />
            {/* نواة أو موقع فعّال داخلي */}
            <circle
              cx="118"
              cy="140"
              r={36 + pctA * 0.12}
              fill="#ffffff"
              stroke={palette.stroke}
              strokeWidth="2.5"
              strokeDasharray={resultat.ton === 'clay' ? '6 4' : undefined}
            />
            <text x="118" y="136" textAnchor="middle" fontSize="11" fontWeight="800" fill={palette.accent}>
              {resultat.valeurA}%
            </text>
            <text x="118" y="152" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#51685e">
              نشاط / تكامل
            </text>

            {/* جسر تدفّق وسلسلة خطوات تفاعلية */}
            <line
              x1="166"
              y1="140"
              x2="232"
              y2="140"
              stroke={palette.stroke}
              strokeWidth={resultat.ton === 'clay' ? 2 : 4}
              strokeDasharray={resultat.ton === 'clay' ? '5 5' : undefined}
            />
            {resultat.ton === 'clay' ? (
              <g>
                <line x1="191" y1="128" x2="207" y2="152" stroke="#c2463a" strokeWidth="3.5" strokeLinecap="round" />
                <line x1="207" y1="128" x2="191" y2="152" stroke="#c2463a" strokeWidth="3.5" strokeLinecap="round" />
              </g>
            ) : (
              <polygon points="234,140 222,133 222,147" fill={palette.stroke} />
            )}

            {/* وحدات ناتجة (أحماض أمينية / نواتج / خلايا منفّذة) */}
            <g>
              {[0, 1, 2, 3, 4].map((idx) => {
                const actif = idx < Math.max(1, Math.round((pctB / 100) * 5));
                const cx = 258 + (idx % 3) * 32;
                const cy = idx < 3 ? 114 : 162;
                return (
                  <g key={idx}>
                    <circle
                      cx={cx}
                      cy={cy}
                      r="13"
                      fill={actif ? palette.stroke : '#e6ece4'}
                      opacity={actif ? 0.92 : 0.45}
                    />
                    <text
                      x={cx}
                      y={cy + 4}
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight="800"
                      fill={actif ? '#ffffff' : '#6c7f75'}
                    >
                      {idx + 1}
                    </text>
                  </g>
                );
              })}
              <text x="290" y="198" textAnchor="middle" fontSize="10.5" fontWeight="800" fill={palette.accent}>
                {resultat.labelB}
              </text>
            </g>

            {/* لوحة القياس اليمنى */}
            <rect x="372" y="58" width="166" height="164" rx="14" fill="#ffffff" stroke="#dbe4d8" strokeWidth="1.2" />
            <text x="455" y="84" textAnchor="middle" fontSize="11" fontWeight="800" fill="#234135">
              قراءة المختبر
            </text>
            <text x="455" y="112" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#5b7066">
              {resultat.labelA}
            </text>
            <text x="455" y="134" textAnchor="middle" fontSize="18" fontWeight="900" fill={palette.stroke}>
              {`${resultat.valeurA} ${resultat.uniteA}`}
            </text>
            <line x1="392" y1="148" x2="518" y2="148" stroke="#e4eadf" strokeWidth="1" />
            <text x="455" y="170" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#5b7066">
              {resultat.labelB}
            </text>
            <text x="455" y="194" textAnchor="middle" fontSize="18" fontWeight="900" fill="#2b5f7e">
              {`${resultat.valeurB} ${resultat.uniteB}`}
            </text>
          </g>
        )}

        {/* 3) شريط الهجرة الكهربائية (pH / pHi) */}
        {experience.visuel === 'electrophorese' && (
          <g>
            {/* القطب السالب والموجب */}
            <rect x="34" y="86" width="44" height="84" rx="10" fill="#fbe2df" stroke="#c2463a" strokeWidth="1.6" />
            <text x="56" y="122" textAnchor="middle" fontSize="22" fontWeight="900" fill="#c2463a">
              −
            </text>
            <text x="56" y="144" textAnchor="middle" fontSize="10" fontWeight="800" fill="#8f261e">
              قطب سالب
            </text>

            <rect x="482" y="86" width="44" height="84" rx="10" fill="#d9eee4" stroke="#1f6f54" strokeWidth="1.6" />
            <text x="504" y="122" textAnchor="middle" fontSize="22" fontWeight="900" fill="#1f6f54">
              +
            </text>
            <text x="504" y="144" textAnchor="middle" fontSize="10" fontWeight="800" fill="#144938">
              قطب موجب
            </text>

            {/* شريط ورق الترشيح */}
            <rect x="86" y="96" width="388" height="64" rx="10" fill="#ffffff" stroke="#c5d4c4" strokeWidth="2" />
            {/* خط المنتصف (نقطة الوضع) */}
            <line x1="280" y1="84" x2="280" y2="174" stroke="#7d9086" strokeDasharray="5 4" strokeWidth="1.6" />
            <text x="280" y="190" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#51685e">
              خطّ الوضع (المنتصف)
            </text>

            {/* بقعة الحمض الأميني المتحرّكة */}
            {(() => {
              const decal = typeof resultat.extra === 'number' ? resultat.extra : 0;
              const cx = 280 + Math.max(-155, Math.min(155, decal * 1.55));
              return (
                <g>
                  {Math.abs(decal) > 6 && (
                    <line
                      x1="280"
                      y1="128"
                      x2={cx}
                      y2="128"
                      stroke={palette.stroke}
                      strokeWidth="3"
                      strokeDasharray="4 3"
                    />
                  )}
                  <ellipse
                    cx={cx}
                    cy="128"
                    rx="20"
                    ry="18"
                    fill={palette.stroke}
                    stroke="#ffffff"
                    strokeWidth="2.5"
                  />
                  <text x={cx} y="132" textAnchor="middle" fontSize="12" fontWeight="900" fill="#ffffff">
                    {decal < -6 ? '+' : decal > 6 ? '−' : '±'}
                  </text>
                </g>
              );
            })()}

            <text x="280" y="220" textAnchor="middle" fontSize="12" fontWeight="800" fill={palette.accent}>
              {`${resultat.labelA}: ${resultat.valeurA} ${resultat.uniteA}   ·   ${resultat.labelB}: ${resultat.valeurB} ${resultat.uniteB}`}
            </text>
          </g>
        )}

        {/* 4) راسم الاهتزاز المهبطي (كمون غشائي / مشبك) */}
        {experience.visuel === 'oscilloscope' && (
          <g>
            {/* شاشة الراسم الداكنة المريحة */}
            <rect x="28" y="56" width="346" height="172" rx="14" fill="#102920" stroke="#225342" strokeWidth="2" />
            {/* شبكة الراسم */}
            {[86, 118, 150, 182].map((y) => (
              <line key={y} x1="40" y1={y} x2="362" y2={y} stroke="#1f4939" strokeWidth="1" />
            ))}
            {[90, 150, 210, 270, 330].map((x) => (
              <line key={x} x1={x} y1="68" x2={x} y2="216" stroke="#1f4939" strokeWidth="1" />
            ))}
            {/* خط العتبة -55 mV */}
            <line x1="42" y1="150" x2="360" y2="150" stroke="#f0c36d" strokeDasharray="5 4" strokeWidth="1.2" />
            <text
              x="356"
              y="144"
              textAnchor="end"
              fontSize="9.5"
              fontWeight="700"
              fill="#f0c36d"
              style={{ direction: 'rtl', unicodeBidi: 'isolate' }}
            >
              عتبة ‎-55 mV
            </text>
            {/* خط الراحة -70 mV */}
            <text x="48" y="196" textAnchor="start" fontSize="9.5" fontWeight="700" fill="#8fd1b5">
              -70 mV
            </text>

            {/* موجة التسجيل الكهربائي */}
            {(() => {
              const estInhib =
                conditionId.includes('gaba') ||
                conditionId.includes('inhib') ||
                conditionId.includes('c2') ||
                (resultat.uniteA === 'mV' && resultat.valeurA < -70) ||
                (typeof resultat.extra === 'number' && resultat.extra < -70);
              const estTea = conditionId.includes('tea');
              const picActif =
                !estInhib &&
                ((resultat.uniteA === 'mV' && resultat.valeurA >= -50) ||
                  (resultat.uniteA !== 'mV' && pctA >= 55) ||
                  (resultat.uniteB === '%' && pctB >= 60 && resultat.ton === 'forest'));
              const d = estInhib
                ? 'M 42 182 L 130 182 Q 165 212 214 186 L 358 182'
                : estTea && picActif
                  ? 'M 42 182 L 118 182 L 142 78 L 228 84 Q 268 132 308 182 L 358 182'
                  : picActif
                    ? 'M 42 182 L 116 182 L 140 76 L 166 198 L 194 182 L 236 182 L 260 78 L 286 198 L 314 182 L 358 182'
                    : `M 42 182 L 126 182 Q 165 ${182 - Math.max(8, pctB * 0.25)} 214 182 L 358 182`;
              const couleurOnde = estInhib ? '#ff8b7b' : estTea && picActif ? '#fbbf24' : picActif ? '#6ee7b7' : '#fbbf24';
              return (
                <path
                  d={d}
                  fill="none"
                  stroke={couleurOnde}
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              );
            })()}

            {/* بطاقة قياس الراسم */}
            <rect x="388" y="56" width="150" height="172" rx="14" fill="#ffffff" stroke="#dbe4d8" strokeWidth="1.2" />
            <text x="463" y="84" textAnchor="middle" fontSize="11" fontWeight="800" fill="#234135">
              قياسات التسجيل
            </text>
            <text x="463" y="114" textAnchor="middle" fontSize="10" fontWeight="700" fill="#5d7268">
              {resultat.labelA}
            </text>
            <text x="463" y="138" textAnchor="middle" fontSize="18" fontWeight="900" fill={palette.stroke}>
              {`${resultat.valeurA} ${resultat.uniteA}`}
            </text>
            <line x1="406" y1="154" x2="520" y2="154" stroke="#e4eadf" strokeWidth="1" />
            <text x="463" y="176" textAnchor="middle" fontSize="10" fontWeight="700" fill="#5d7268">
              {resultat.labelB}
            </text>
            <text x="463" y="200" textAnchor="middle" fontSize="17" fontWeight="900" fill="#2b5f7e">
              {`${resultat.valeurB} ${resultat.uniteB}`}
            </text>
          </g>
        )}

        {/* 5) مقطع جيولوجي (كرة أرضية / غوص / اصطدام / انقطاعات) */}
        {experience.visuel === 'coupe-geologie' && (
          <g>
            {/* الطبقات الجيولوجية */}
            <rect x="28" y="60" width="340" height="162" rx="14" fill="#eef4ec" stroke="#c5d4c4" strokeWidth="1.5" />
            {/* طبقة قشرية عليا */}
            <path d="M 28 96 L 188 96 L 230 108 L 368 96 L 368 60 L 28 60 Z" fill="#c7d8c5" />
            {/* رداء ليتوسفيري + غوص مائل */}
            <path
              d={`M 28 96 L 195 96 L ${245 + ratioSlider * 70} ${145 + ratioSlider * 55} L ${215 + ratioSlider * 70} ${165 + ratioSlider * 45} L 170 120 L 28 120 Z`}
              fill="#6a8f7b"
              opacity="0.88"
            />
            {/* أستينوسفير */}
            <rect x="28" y="168" width="340" height="54" rx="8" fill="#e8b896" opacity="0.55" />
            {/* عمق المؤشّر المتحكّم فيه */}
            {(() => {
              const yDepth = 74 + ratioSlider * 130;
              return (
                <g>
                  <line x1="34" y1={yDepth} x2="362" y2={yDepth} stroke={palette.stroke} strokeWidth="2.2" strokeDasharray="6 4" />
                  <circle cx={190 + ratioSlider * 85} cy={yDepth} r="7" fill={palette.stroke} stroke="#ffffff" strokeWidth="2" />
                </g>
              );
            })()}
            <text x="88" y="82" textAnchor="middle" fontSize="10" fontWeight="800" fill="#234135">
              قشرة / سطح
            </text>
            <text x="88" y="148" textAnchor="middle" fontSize="10" fontWeight="800" fill="#234135">
              رداء صلب
            </text>
            <text x="88" y="200" textAnchor="middle" fontSize="10" fontWeight="800" fill="#7a3e24">
              أستينوسفير / عمق
            </text>

            {/* لوحة القراءة الجيولوجية */}
            <rect x="382" y="60" width="156" height="162" rx="14" fill="#ffffff" stroke="#dbe4d8" strokeWidth="1.2" />
            <text x="460" y="86" textAnchor="middle" fontSize="11" fontWeight="800" fill="#234135">
              المؤشّر الجيولوجي
            </text>
            <text x="460" y="114" textAnchor="middle" fontSize="10" fontWeight="700" fill="#5d7268">
              {resultat.labelA}
            </text>
            <text x="460" y="138" textAnchor="middle" fontSize="17" fontWeight="900" fill={palette.stroke}>
              {`${resultat.valeurA} ${resultat.uniteA}`}
            </text>
            <line x1="400" y1="152" x2="520" y2="152" stroke="#e4eadf" strokeWidth="1" />
            <text x="460" y="174" textAnchor="middle" fontSize="10" fontWeight="700" fill="#5d7268">
              {resultat.labelB}
            </text>
            <text x="460" y="198" textAnchor="middle" fontSize="17" fontWeight="900" fill="#2b5f7e">
              {`${resultat.valeurB} ${resultat.uniteB}`}
            </text>
          </g>
        )}

        {/* 6) مخطط الطور الضغط / الحرارة (P / T — صلبوس ومغماتيت) */}
        {experience.visuel === 'phase-pt' && (
          <g>
            {/* محاور P/T */}
            <line x1="54" y1="62" x2="54" y2="210" stroke="#355246" strokeWidth="2" />
            <line x1="54" y1="62" x2="352" y2="62" stroke="#355246" strokeWidth="2" />
            {/* منطقة الصخر الصلب */}
            <rect x="56" y="64" width="142" height="144" fill="#e5efe9" opacity="0.7" />
            {/* منطقة الانصهار الجزئي */}
            <rect x="198" y="64" width="84" height="144" fill="#f9ecd1" opacity="0.8" />
            {/* منطقة الصهارة */}
            <rect x="282" y="64" width="68" height="144" fill="#fbe2df" opacity="0.8" />
            {/* منحنى الصلبوس */}
            <path
              d={conditionId === 'sec' ? 'M 262 66 Q 268 135 280 206' : 'M 188 66 Q 196 135 206 206'}
              fill="none"
              stroke="#c2463a"
              strokeWidth="2.8"
            />
            <text
              x={conditionId === 'sec' ? 270 : 196}
              y="224"
              textAnchor="middle"
              fontSize="10"
              fontWeight="800"
              fill="#922920"
            >
              منحنى الصلبوس
            </text>
            <text x="122" y="84" textAnchor="middle" fontSize="10" fontWeight="800" fill="#1f6f54">
              صخر صلب
            </text>
            <text x="240" y="84" textAnchor="middle" fontSize="10" fontWeight="800" fill="#8a5b0c">
              انصهار جزئي
            </text>

            {/* النقطة التجريبية المتحرّكة */}
            {(() => {
              const px = 70 + ratioSlider * 265;
              const py = 104 + ratioSlider * 68;
              return (
                <g>
                  <circle cx={px} cy={py} r="10" fill={palette.stroke} stroke="#ffffff" strokeWidth="3" />
                  <circle cx={px} cy={py} r="17" fill="none" stroke={palette.stroke} strokeOpacity="0.35" strokeWidth="2" />
                </g>
              );
            })()}

            {/* بطاقة قراءة P/T */}
            <rect x="372" y="62" width="166" height="150" rx="14" fill="#ffffff" stroke="#dbe4d8" strokeWidth="1.2" />
            <text x="455" y="92" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#5d7268">
              {resultat.labelA}
            </text>
            <text x="455" y="118" textAnchor="middle" fontSize="20" fontWeight="900" fill={palette.stroke}>
              {`${resultat.valeurA} ${resultat.uniteA}`}
            </text>
            <line x1="392" y1="136" x2="518" y2="136" stroke="#e4eadf" strokeWidth="1" />
            <text x="455" y="160" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#5d7268">
              {resultat.labelB}
            </text>
            <text x="455" y="186" textAnchor="middle" fontSize="20" fontWeight="900" fill="#2b5f7e">
              {`${resultat.valeurB} ${resultat.uniteB}`}
            </text>
          </g>
        )}

        {/* 7) مخطط تدفّق طاقوي / أشرطة استهلاك وإنتاج ATP */}
        {experience.visuel === 'pyramide-flux' && (
          <g>
            {/* مقياسان متقابلان للتدفّق الطاقوي */}
            <rect x="30" y="64" width="500" height="154" rx="14" fill="#ffffff" stroke="#dbe4d8" strokeWidth="1.2" />

            {/* شريط A */}
            <text x="510" y="96" textAnchor="end" fontSize="12" fontWeight="800" fill={palette.accent}>
              {resultat.labelA}
            </text>
            <text x="50" y="96" textAnchor="start" fontSize="14" fontWeight="900" fill={palette.stroke}>
              {`${resultat.valeurA} ${resultat.uniteA}`}
            </text>
            <rect x="50" y="106" width="460" height="22" rx="11" fill="#edf2eb" />
            <rect
              x="50"
              y="106"
              width={Math.max(14, (pctA / 100) * 460)}
              height="22"
              rx="11"
              fill={palette.stroke}
            />

            {/* شريط B */}
            <text x="510" y="158" textAnchor="end" fontSize="12" fontWeight="800" fill="#2b5f7e">
              {resultat.labelB}
            </text>
            <text x="50" y="158" textAnchor="start" fontSize="14" fontWeight="900" fill="#3b7a9e">
              {`${resultat.valeurB} ${resultat.uniteB}`}
            </text>
            <rect x="50" y="168" width="460" height="22" rx="11" fill="#edf2eb" />
            <rect
              x="50"
              y="168"
              width={Math.max(14, (pctB / 100) * 460)}
              height="22"
              rx="11"
              fill="#3b7a9e"
            />
          </g>
        )}
      </svg>
    </div>
  );
}
