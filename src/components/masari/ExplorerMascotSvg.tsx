// src/components/masari/ExplorerMascotSvg.tsx
// المستكشف الأخضر الوفيّ (Pure Inline SVG) — خوذة السفاري مع البُرعم المتمايل،
// العيون اللامعة الرّامشة، السترة المخيّطة، والبوصلة الذهبية المتوهّجة.

import { useId } from 'react';

interface Props {
  className?: string;
}

export default function ExplorerMascotSvg({ className = 'w-full h-auto drop-shadow-md' }: Props) {
  const uid = useId().replace(/:/g, '');

  return (
    <svg
      viewBox="0 0 225 270"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`furHead-${uid}`} cx="38%" cy="34%" r="62%">
          <stop offset="0%" stopColor="#B0ED47" />
          <stop offset="44%" stopColor="#65B024" />
          <stop offset="80%" stopColor="#3A7717" />
          <stop offset="100%" stopColor="#224E0D" />
        </radialGradient>
        <radialGradient id={`furSunRim-${uid}`} cx="32%" cy="44%" r="52%">
          <stop offset="0%" stopColor="#D2FA78" stopOpacity="0.58" />
          <stop offset="100%" stopColor="#65B024" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`furLimb-${uid}`} cx="36%" cy="32%" r="68%">
          <stop offset="0%" stopColor="#A6E63E" />
          <stop offset="56%" stopColor="#539C1F" />
          <stop offset="100%" stopColor="#24520F" />
        </radialGradient>
        <radialGradient id={`irisGrad-${uid}`} cx="40%" cy="36%" r="62%">
          <stop offset="0%" stopColor="#FFC240" />
          <stop offset="52%" stopColor="#D67410" />
          <stop offset="88%" stopColor="#8A3F06" />
          <stop offset="100%" stopColor="#522103" />
        </radialGradient>
        <linearGradient id={`pithHat-${uid}`} x1="74" y1="20" x2="180" y2="88" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F2D7B0" />
          <stop offset="50%" stopColor="#CCA070" />
          <stop offset="100%" stopColor="#8C5E35" />
        </linearGradient>
        <linearGradient id={`pithBrimUnder-${uid}`} x1="72" y1="62" x2="186" y2="78" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#784D28" />
          <stop offset="100%" stopColor="#523015" />
        </linearGradient>
        <linearGradient id={`vestGrad-${uid}`} x1="84" y1="128" x2="168" y2="198" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#A8673C" />
          <stop offset="52%" stopColor="#7B4523" />
          <stop offset="100%" stopColor="#4D2710" />
        </linearGradient>
        <linearGradient id={`tanCloth-${uid}`} x1="76" y1="130" x2="178" y2="220" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E6C59E" />
          <stop offset="55%" stopColor="#C99E72" />
          <stop offset="100%" stopColor="#A3774B" />
        </linearGradient>
        <linearGradient id={`bootGrad-${uid}`} x1="76" y1="220" x2="168" y2="255" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#9E5E35" />
          <stop offset="58%" stopColor="#733F1E" />
          <stop offset="100%" stopColor="#4A250E" />
        </linearGradient>
        <radialGradient id={`compAura-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFF294" stopOpacity="0.96" />
          <stop offset="48%" stopColor="#FFD23F" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#FFD23F" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`goldComp-${uid}`} x1="14" y1="108" x2="62" y2="156" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF7BF" />
          <stop offset="46%" stopColor="#F7BC2E" />
          <stop offset="100%" stopColor="#B57104" />
        </linearGradient>
        <linearGradient id={`scrollGrad-${uid}`} x1="170" y1="88" x2="216" y2="144" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F2DCB8" />
          <stop offset="55%" stopColor="#D6B282" />
          <stop offset="100%" stopColor="#AA8050" />
        </linearGradient>
      </defs>

      {/* Soft ground shadow */}
      <ellipse cx="126" cy="259" rx="58" ry="9.5" fill="rgba(16, 44, 30, 0.17)" />

      {/* Backpack + Spiral Bedroll + 2 Parchment Map Scrolls */}
      <g>
        <g transform="rotate(24 192 114)">
          <rect x="180" y="84" width="17" height="58" rx="4.5" fill={`url(#scrollGrad-${uid})`} stroke="#78522E" strokeWidth="1.6" />
          <ellipse cx="188.5" cy="85.5" rx="8.5" ry="3.2" fill="#DEC094" stroke="#78522E" strokeWidth="1.4" />
          <path d="M183 100 L189 106 L185 114 L191 120 M192 96 L189 104" stroke="#6E4824" strokeWidth="1.15" opacity="0.65" strokeLinecap="round" />
        </g>
        <g transform="rotate(39 203 125)">
          <rect x="193" y="96" width="15" height="48" rx="4" fill={`url(#scrollGrad-${uid})`} stroke="#78522E" strokeWidth="1.5" />
          <ellipse cx="200.5" cy="97.5" rx="7.5" ry="2.8" fill="#DEC094" stroke="#78522E" strokeWidth="1.3" />
          <path d="M196 111 L202 118 L199 125" stroke="#6E4824" strokeWidth="1.1" opacity="0.6" strokeLinecap="round" />
        </g>
        <rect x="157" y="97" width="28" height="36" rx="12" fill="#9E8968" stroke="#523E26" strokeWidth="1.7" />
        <path d="M164 98 V132 M173 98 V132" stroke="#634B30" strokeWidth="1.5" opacity="0.5" />
        <ellipse cx="180" cy="115" rx="7.2" ry="14" fill="#B8A27E" stroke="#523E26" strokeWidth="1.5" />
        <path d="M179 105 C184 106, 185 123, 179 124 C174 124, 174 110, 179 111" stroke="#523E26" strokeWidth="1.4" strokeLinecap="round" />
        <path d="M161 124 L196 135 L186 182 L158 175 Z" fill="#6E3D20" stroke="#45220D" strokeWidth="1.9" strokeLinejoin="round" />
      </g>

      {/* Legs & Hiking Boots */}
      <g>
        <rect x="97" y="210" width="22" height="20" rx="8" fill={`url(#furLimb-${uid})`} />
        <rect x="135" y="210" width="22" height="20" rx="8" fill={`url(#furLimb-${uid})`} />

        <path d="M96 223 H120 V247 C120 251 115 253 108 253 H82 C75 253 73 245 78 239 L94 230 Z" fill={`url(#bootGrad-${uid})`} stroke="#42210C" strokeWidth="1.9" strokeLinejoin="round" />
        <path d="M81 243 C84 239, 90 238, 94 240" stroke="#C9885B" strokeWidth="2" strokeLinecap="round" opacity="0.68" />
        <path d="M76 249 H120 V255 C120 257 117 258 113 258 H80 C76 258 75 254 76 249 Z" fill="#3B1E0C" />
        <path d="M94 229 L104 232 M90 234 L101 237 M87 239 L98 242" stroke="#E5BE91" strokeWidth="2" strokeLinecap="round" />

        <path d="M135 223 H159 L169 241 C173 247 169 253 161 253 H138 C133 253 132 250 133 245 Z" fill={`url(#bootGrad-${uid})`} stroke="#42210C" strokeWidth="1.9" strokeLinejoin="round" />
        <path d="M153 240 C158 239, 163 241, 165 244" stroke="#C9885B" strokeWidth="2" strokeLinecap="round" opacity="0.68" />
        <path d="M132 249 H170 V255 C170 257 167 258 163 258 H137 C133 258 132 254 132 249 Z" fill="#3B1E0C" />
        <path d="M144 230 L154 229 M145 235 L156 234 M146 241 L158 240" stroke="#E5BE91" strokeWidth="2" strokeLinecap="round" />
      </g>

      {/* Tan Cargo Shorts */}
      <g>
        <path d="M91 186 H162 L165 217 C165 220 160 221 154 221 H133 L127 206 L121 221 H97 C92 221 88 220 88 216 Z" fill={`url(#tanCloth-${uid})`} stroke="#7D5631" strokeWidth="1.9" strokeLinejoin="round" />
        <rect x="88" y="211" width="33" height="9" rx="3.5" fill="#CCA173" stroke="#7D5631" strokeWidth="1.5" />
        <rect x="132" y="211" width="33" height="9" rx="3.5" fill="#CCA173" stroke="#7D5631" strokeWidth="1.5" />
        <path d="M153 194 H163 V208 H154 Z" fill="#BA8E60" stroke="#7D5631" strokeWidth="1.3" />
      </g>

      {/* Right Arm */}
      <g>
        <path d="M170 150 C190 154, 200 171, 195 186 C190 200, 172 203, 162 195 C157 190, 159 180, 166 177 C173 174, 172 166, 165 162 Z" fill={`url(#furLimb-${uid})`} />
        <circle cx="192" cy="176" r="7" fill={`url(#furLimb-${uid})`} />
        <circle cx="183" cy="193" r="6.5" fill={`url(#furLimb-${uid})`} />
        <path d="M189 166 Q195 170 192 177 M184 191 Q188 195 182 197" stroke="#9EE842" strokeWidth="1.8" strokeLinecap="round" opacity="0.72" />
      </g>

      {/* Left Arm Cupping Golden Compass */}
      <g>
        <path d="M82 151 C63 159, 44 159, 30 148 C19 140, 18 125, 26 117 C33 111, 45 115, 50 125 C58 136, 70 136, 82 134 Z" fill={`url(#furLimb-${uid})`} />
        <circle cx="21" cy="132" r="7.5" fill={`url(#furLimb-${uid})`} />
        <circle cx="33" cy="147" r="7" fill={`url(#furLimb-${uid})`} />
        <circle cx="54" cy="133" r="6.5" fill={`url(#furLimb-${uid})`} />
        <ellipse cx="38" cy="136" rx="19" ry="15" fill="#FFE875" opacity="0.28" />
      </g>

      {/* Safari Shirt & Stitched 4-Pocket Leather Vest */}
      <g>
        <path d="M75 136 L96 130 L99 154 L79 159 Z" fill={`url(#tanCloth-${uid})`} stroke="#78522E" strokeWidth="1.7" strokeLinejoin="round" />
        <path d="M73 137 L81 159 L88 157 L80 135 Z" fill="#ECCBA5" stroke="#78522E" strokeWidth="1.4" />
        <path d="M156 130 L178 138 L172 159 L153 154 Z" fill={`url(#tanCloth-${uid})`} stroke="#78522E" strokeWidth="1.7" strokeLinejoin="round" />
        <path d="M171 136 L164 158 L172 160 L179 138 Z" fill="#ECCBA5" stroke="#78522E" strokeWidth="1.4" />

        <rect x="112" y="134" width="29" height="56" fill="#A3663D" stroke="#592F14" strokeWidth="1.5" />
        <circle cx="126.5" cy="146" r="2" fill="#4A240E" />
        <circle cx="126.5" cy="158" r="2" fill="#4A240E" />
        <circle cx="126.5" cy="171" r="2" fill="#4A240E" />

        <path d="M89 130 L114 139 L113 192 H92 C88 192 86 188 87 183 Z" fill={`url(#vestGrad-${uid})`} stroke="#45210C" strokeWidth="1.9" strokeLinejoin="round" />
        <path d="M164 130 L139 139 L140 192 H161 C165 192 167 188 166 183 Z" fill={`url(#vestGrad-${uid})`} stroke="#45210C" strokeWidth="1.9" strokeLinejoin="round" />
        <path d="M92 136 L91 188 M110 142 L109 188 M143 142 L144 188 M161 136 L162 188" stroke="#E8C69E" strokeWidth="1.2" strokeDasharray="3 2.5" opacity="0.72" />

        <path d="M100 126 L120 139 L110 148 L92 134 Z" fill="#D1A67A" stroke="#694020" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M153 126 L133 139 L143 148 L161 134 Z" fill="#D1A67A" stroke="#694020" strokeWidth="1.6" strokeLinejoin="round" />

        <rect x="93" y="149" width="15" height="14.5" rx="2.8" fill="#8C512B" stroke="#45210C" strokeWidth="1.3" />
        <path d="M93 149.5 L100.5 155.5 L108 149.5" fill="#A8673C" stroke="#45210C" strokeWidth="1.1" />
        <circle cx="100.5" cy="153.5" r="1.2" fill="#E8BE66" />

        <rect x="145" y="149" width="15" height="14.5" rx="2.8" fill="#8C512B" stroke="#45210C" strokeWidth="1.3" />
        <path d="M145 149.5 L152.5 155.5 L160 149.5" fill="#A8673C" stroke="#45210C" strokeWidth="1.1" />
        <circle cx="152.5" cy="153.5" r="1.2" fill="#E8BE66" />

        <rect x="89" y="170" width="19" height="17" rx="3.2" fill="#874C27" stroke="#45210C" strokeWidth="1.4" />
        <path d="M89 171 L98.5 178.5 L108 171" fill="#A66439" stroke="#45210C" strokeWidth="1.1" />
        <circle cx="98.5" cy="176" r="1.3" fill="#E8BE66" />

        <rect x="145" y="170" width="19" height="17" rx="3.2" fill="#874C27" stroke="#45210C" strokeWidth="1.4" />
        <path d="M145 171 L154.5 178.5 L164 171" fill="#A66439" stroke="#45210C" strokeWidth="1.1" />
        <circle cx="154.5" cy="176" r="1.3" fill="#E8BE66" />

        <path d="M90 128 H99.5 V147 H90 Z" fill="#7D4927" stroke="#45210C" strokeWidth="1.4" />
        <rect x="89" y="137" width="11.5" height="7.5" rx="1.6" fill="#F0C362" stroke="#6B4606" strokeWidth="1.2" />
        <path d="M153.5 128 H163 V147 H153.5 Z" fill="#7D4927" stroke="#45210C" strokeWidth="1.4" />
        <rect x="152.5" y="137" width="11.5" height="7.5" rx="1.6" fill="#F0C362" stroke="#6B4606" strokeWidth="1.2" />

        <rect x="110" y="155" width="33" height="5.8" rx="2" fill="#572D12" />
        <rect x="122" y="153.5" width="9" height="8.8" rx="1.8" fill="#F2C665" stroke="#5E3B06" strokeWidth="1.2" />
        <rect x="108" y="180" width="37" height="8.5" rx="2" fill="#572D12" />
        <rect x="120" y="177.5" width="13.5" height="13.5" rx="2.8" fill="#F5CB6B" stroke="#5E3B06" strokeWidth="1.5" />
        <rect x="123.5" y="181" width="6.5" height="6.5" rx="1" fill="#572D12" />
      </g>

      {/* Round Plush Moss-Green Head */}
      <g>
        <g fill={`url(#furHead-${uid})`}>
          <ellipse cx="126" cy="100" rx="52" ry="49" />
          <circle cx="78" cy="91" r="11" />
          <circle cx="76" cy="105" r="11.5" />
          <circle cx="83" cy="120" r="11" />
          <circle cx="96" cy="134" r="11.5" />
          <circle cx="112" cy="142" r="11" />
          <circle cx="126" cy="144" r="11.5" />
          <circle cx="140" cy="142" r="11" />
          <circle cx="156" cy="134" r="11.5" />
          <circle cx="169" cy="120" r="11" />
          <circle cx="176" cy="105" r="11.5" />
          <circle cx="174" cy="91" r="11" />
        </g>

        <ellipse cx="114" cy="98" rx="44" ry="40" fill={`url(#furSunRim-${uid})`} />

        <path
          d="M77 95 Q72 99 76 105 M80 116 Q76 121 82 125 M175 95 Q180 99 176 105 M172 116 Q176 121 170 125 M114 146 Q120 151 126 147 M128 147 Q134 151 140 146 M95 137 Q100 142 105 139 M157 137 Q152 142 147 139"
          stroke="#A2EB48"
          strokeWidth="2.1"
          strokeLinecap="round"
          opacity="0.72"
        />
        <path
          d="M89 111 Q94 116 99 113 M163 111 Q158 116 153 113 M121 134 Q126 138 131 134"
          stroke="#3C7A17"
          strokeWidth="1.9"
          strokeLinecap="round"
          opacity="0.48"
        />

        <path d="M76 70 Q126 58 176 72 L174 80 Q126 67 78 79 Z" fill="#183D09" opacity="0.32" />

        {/* Friendly Eyebrows */}
        <path d="M92 83 Q103 75 116 74" stroke="#285912" strokeWidth="7.2" strokeLinecap="round" />
        <path d="M94 82 Q103 76.5 114 75.5" stroke="#45851C" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M160 83 Q149 75 136 74" stroke="#285912" strokeWidth="7.2" strokeLinecap="round" />
        <path d="M158 82 Q149 76.5 138 75.5" stroke="#45851C" strokeWidth="2.2" strokeLinecap="round" />

        {/* Glossy Amber-Honey Eyes + Smooth Periodic Blink */}
        <g>
          <ellipse cx="107" cy="99" rx="15" ry="15.5" fill="#2A5E12" opacity="0.22" />
          <ellipse cx="145" cy="99" rx="15" ry="15.5" fill="#2A5E12" opacity="0.22" />

          <circle cx="107" cy="98" r="13.2" fill="#FFFFFF" stroke="#366E17" strokeWidth="1.4" />
          <path d="M95 94 Q107 85 119 94" stroke="#CBDAC4" strokeWidth="3" opacity="0.52" />
          <circle cx="108.8" cy="99" r="8.5" fill={`url(#irisGrad-${uid})`} />
          <circle cx="109.1" cy="99" r="4.8" fill="#1B0E04" />
          <circle cx="105.4" cy="94.6" r="3.3" fill="#FFFFFF" />
          <circle cx="112.4" cy="102.8" r="1.4" fill="#FFFFFF" opacity="0.86" />

          <circle cx="145" cy="98" r="13.2" fill="#FFFFFF" stroke="#366E17" strokeWidth="1.4" />
          <path d="M133 94 Q145 85 157 94" stroke="#CBDAC4" strokeWidth="3" opacity="0.52" />
          <circle cx="143.2" cy="99" r="8.5" fill={`url(#irisGrad-${uid})`} />
          <circle cx="142.9" cy="99" r="4.8" fill="#1B0E04" />
          <circle cx="139.6" cy="94.6" r="3.3" fill="#FFFFFF" />
          <circle cx="146.6" cy="102.8" r="1.4" fill="#FFFFFF" opacity="0.86" />

          <g className="masari-eyelids">
            <circle cx="107" cy="98" r="13.8" fill="#529B1E" />
            <circle cx="145" cy="98" r="13.8" fill="#529B1E" />
            <path d="M95 101 Q107 107 119 101 M133 101 Q145 107 157 101" stroke="#1E470B" strokeWidth="2.3" strokeLinecap="round" />
          </g>
        </g>

        {/* Warm Closed Smile */}
        <path d="M103 119.5 Q126 130.5 149 119.5" stroke="#1C470B" strokeWidth="3.8" strokeLinecap="round" />
        <path d="M101.5 117.5 Q103.5 120.5 106 120.2 M150.5 117.5 Q148.5 120.5 146 120.2" stroke="#2D6314" strokeWidth="2.1" strokeLinecap="round" />
        <path d="M117 127.5 Q126 131 135 127.5" stroke="#96E842" strokeWidth="1.9" strokeLinecap="round" opacity="0.52" />
      </g>

      {/* Safari Pith Helmet + Swaying 2-Leaf Sprout */}
      <g>
        <g className="masari-sprout">
          <path d="M150 32 Q156 13 174 14" stroke="#479C22" strokeWidth="4" strokeLinecap="round" />
          <path d="M170 14 C169 6, 184 4, 187 12 C182 18, 173 19, 170 14 Z" fill="#92E63C" stroke="#2B6915" strokeWidth="1.3" />
          <path d="M173 11 L183 10" stroke="#D1FF8C" strokeWidth="1.2" strokeLinecap="round" />
          <path d="M164 23 C176 19, 191 28, 186 40 C175 42, 164 33, 164 23 Z" fill="#6CC427" stroke="#2B6915" strokeWidth="1.3" />
          <path d="M167 25 L182 35" stroke="#B4F56B" strokeWidth="1.3" strokeLinecap="round" />
        </g>

        <path d="M68 68 C94 55, 160 56, 184 74 C172 80, 152 67, 126 66 C100 66, 80 76, 68 68 Z" fill={`url(#pithBrimUnder-${uid})`} />
        <path d="M85 57 C90 27, 112 19, 132 21 C155 23, 170 39, 173 60 Z" fill={`url(#pithHat-${uid})`} stroke="#734A26" strokeWidth="1.8" />
        <path d="M101 31 C111 24, 124 23, 134 25" stroke="#FFF6E5" strokeWidth="3.4" strokeLinecap="round" opacity="0.6" />
        <path d="M128 21 C124 34, 123 44, 125 54" stroke="#96683C" strokeWidth="1.8" opacity="0.52" />
        <circle cx="154" cy="40" r="2.4" fill="#633C1D" stroke="#E8BA5D" strokeWidth="1" />
        <circle cx="162" cy="44.5" r="2.2" fill="#633C1D" stroke="#E8BA5D" strokeWidth="1" />
        <path d="M85 52 Q129 44 173 55 L174 62 Q129 51 83 59 Z" fill="#59321C" />
        <path d="M64 63 C83 47, 171 48, 192 69 C196 74, 188 83, 176 78 C153 61, 103 58, 79 73 C66 77, 58 69, 64 63 Z" fill={`url(#pithHat-${uid})`} stroke="#734A26" strokeWidth="1.9" strokeLinejoin="round" />
        <path d="M74 61 C94 52, 132 51, 156 56" stroke="#FFF3DB" strokeWidth="1.9" strokeLinecap="round" opacity="0.45" />
      </g>

      {/* Glowing Antique Golden Pocket Compass */}
      <g>
        <circle cx="38" cy="132" r="36" fill={`url(#compAura-${uid})`} className="masari-compass-aura" />
        <circle cx="29" cy="106" r="5.6" stroke="#D98A06" strokeWidth="3" fill="none" />
        <rect x="27" y="110" width="5" height="4.5" rx="1.2" fill="#B87004" transform="rotate(-22 29 112)" />
        <circle cx="38" cy="132" r="22" fill={`url(#goldComp-${uid})`} stroke="#8F5502" strokeWidth="2.1" />
        <circle cx="38" cy="132" r="17" fill="#FFF9D6" stroke="#C9830B" strokeWidth="1.7" />
        <circle cx="38" cy="132" r="14" stroke="#D4951A" strokeWidth="1.2" strokeDasharray="1.8 2.4" />
        <path d="M38 123 L41 129 L47 132 L41 135 L38 141 L35 135 L29 132 L35 129 Z" fill="#F0B537" transform="rotate(45 38 132)" />
        <path d="M38 117.5 L41.5 128.5 L52.5 132 L41.5 135.5 L38 146.5 L34.5 135.5 L23.5 132 L34.5 128.5 Z" fill="#CC7D04" stroke="#7D4902" strokeWidth="1" strokeLinejoin="round" />
        <path d="M38 122 L40.2 129.8 L48 132 L40.2 134.2 L38 142 L35.8 134.2 L28 132 L35.8 129.8 Z" fill="#FFEE88" />
        <circle cx="38" cy="132" r="2.4" fill="#FFFDF2" stroke="#8F5502" strokeWidth="1" />
        <path d="M26 123 C30 116, 40 115, 47 119" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" opacity="0.82" />
      </g>
    </svg>
  );
}
