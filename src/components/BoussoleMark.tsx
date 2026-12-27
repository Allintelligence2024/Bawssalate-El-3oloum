// src/components/BoussoleMark.tsx
// الشعار المتّجهي الموحّد لتطبيق «بوصلة العلوم» — SVG نقي، خفيف، بلا خلفية مربعة ولا علامة مائية.
// يعمل بوضوح تام في الوضعين الداكن والفاتح.

import React from 'react';

export interface BoussoleMarkProps {
  size?: number;
  className?: string;
  withRingBg?: boolean;
  ariaLabel?: string;
}

export default function BoussoleMark({
  size = 36,
  className = '',
  withRingBg = false,
  ariaLabel = 'بوصلة العلوم',
}: BoussoleMarkProps) {
  const svgSize = withRingBg ? Math.round(size * 0.78) : size;

  const svg = (
    <svg
      width={svgSize}
      height={svgSize}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role={ariaLabel ? 'img' : undefined}
      aria-label={ariaLabel || undefined}
      aria-hidden={ariaLabel ? undefined : true}
      className={withRingBg ? 'shrink-0' : `shrink-0 ${className}`.trim()}
    >
      {/* Cadran circulaire extérieur */}
      <circle
        cx="32"
        cy="32"
        r="27"
        className="stroke-[#1E3A30] dark:stroke-[#CBD5E1]"
        strokeWidth="1.6"
        strokeOpacity="0.9"
      />
      {/* Fines graduations périphériques (tick marks) */}
      <g className="stroke-[#1E3A30] dark:stroke-[#CBD5E1]" strokeLinecap="round" strokeOpacity="0.45">
        <line x1="32" y1="6.5" x2="32" y2="9.5" strokeWidth="1" transform="rotate(30 32 32)" />
        <line x1="32" y1="6.5" x2="32" y2="9.5" strokeWidth="1" transform="rotate(60 32 32)" />
        <line x1="32" y1="6.5" x2="32" y2="9.5" strokeWidth="1" transform="rotate(120 32 32)" />
        <line x1="32" y1="6.5" x2="32" y2="9.5" strokeWidth="1" transform="rotate(150 32 32)" />
        <line x1="32" y1="6.5" x2="32" y2="9.5" strokeWidth="1" transform="rotate(210 32 32)" />
        <line x1="32" y1="6.5" x2="32" y2="9.5" strokeWidth="1" transform="rotate(240 32 32)" />
        <line x1="32" y1="6.5" x2="32" y2="9.5" strokeWidth="1" transform="rotate(300 32 32)" />
        <line x1="32" y1="6.5" x2="32" y2="9.5" strokeWidth="1" transform="rotate(330 32 32)" />
      </g>
      {/* 4 repères cardinaux légèrement saillants (N / S / E / O) */}
      <g className="stroke-[#1E3A30] dark:stroke-[#CBD5E1]" strokeWidth="1.9" strokeLinecap="round">
        <line x1="32" y1="3.5" x2="32" y2="10" />
        <line x1="32" y1="54" x2="32" y2="60.5" />
        <line x1="3.5" y1="32" x2="10" y2="32" />
        <line x1="54" y1="32" x2="60.5" y2="32" />
      </g>
      {/* Cercle intérieur discret + 4 courtes marques en croix */}
      <circle
        cx="32"
        cy="32"
        r="19"
        className="stroke-[#1E3A30] dark:stroke-[#CBD5E1]"
        strokeWidth="0.9"
        strokeOpacity="0.28"
      />
      <g className="stroke-[#1E3A30] dark:stroke-[#CBD5E1]" strokeWidth="0.9" strokeLinecap="round" strokeOpacity="0.35">
        <line x1="32" y1="13" x2="32" y2="16.5" />
        <line x1="32" y1="47.5" x2="32" y2="51" />
        <line x1="13" y1="32" x2="16.5" y2="32" />
        <line x1="47.5" y1="32" x2="51" y2="32" />
      </g>
      {/* Aiguille diagonale bicolore inclinée à 45° (Nord-Est / Sud-Ouest) */}
      <g transform="rotate(45 32 32)">
        {/* Pointe Nord-Est en vert émeraude (#10B981) avec facette (#059669) */}
        <polygon points="32,11 37.5,32 32,32" fill="#10B981" />
        <polygon points="32,11 26.5,32 32,32" fill="#059669" />
        {/* Pointe Sud-Ouest : claire bordée en sombre, ardoise en clair pour contraste net */}
        <polygon
          points="32,53 37.5,32 32,32"
          className="fill-[#64748B] stroke-[#475569] dark:fill-[#F8FAFC] dark:stroke-[#CBD5E1]"
          strokeWidth="0.6"
          strokeLinejoin="round"
        />
        <polygon
          points="32,53 26.5,32 32,32"
          className="fill-[#94A3B8] stroke-[#475569] dark:fill-[#E2E8F0] dark:stroke-[#CBD5E1]"
          strokeWidth="0.6"
          strokeLinejoin="round"
        />
      </g>
      {/* Pivot central doré avec centre sombre */}
      <circle cx="32" cy="32" r="4.2" fill="#D4AF37" />
      <circle cx="32" cy="32" r="1.9" fill="#0D211B" />
    </svg>
  );

  if (!withRingBg) return svg;

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-[#0B1B16] ring-1 ring-[#1F4A3D] ${className}`.trim()}
      style={{ width: size, height: size }}
    >
      {svg}
    </span>
  );
}
