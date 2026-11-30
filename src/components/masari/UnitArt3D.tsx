// src/components/masari/UnitArt3D.tsx
// مجسّمات الوحدات الـ 11 ثلاثية الأبعاد مع تأثير «الاستيقاظ التدريجي» (رمادي + 💤 ← ملوّن ← ذهبي):
//   - الوحدة 1: صورة PNG الشفافة المرفقة لـ ADN → ARNm
//   - الوحدات 2..7: صور PNG الشفافة المُولّدة محلياً (/assets/masari/*.png) مع بديل SVG أنيق
//   - الوحدات 8..11: مجسّمات SVG ثلاثية الأبعاد غنية التظليل متناغمة مع نفس الإضاءة

import { useId, useState } from 'react';
import type { AwakeClass, MasariUniteMeta } from '../../data/masariReels';

interface Props {
  meta: MasariUniteMeta;
  awakeClass: AwakeClass;
}

function SculptedUnitSvg({ id }: { id: 'u8' | 'u9' | 'u10' | 'u11' | 'fallback' }) {
  const uid = useId().replace(/:/g, '');

  if (id === 'u8') {
    // Unit 8: 3D Energy Cycle Orb (Chloroplast-Leaf + Mitochondrion-Sun ATP synthesis loop)
    return (
      <svg viewBox="0 0 180 180" fill="none" className="masari-art-img w-full h-auto" aria-hidden="true">
        <defs>
          <radialGradient id={`u8Orb-${uid}`} cx="34%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#9ce65a" />
            <stop offset="52%" stopColor="#4e9c2e" />
            <stop offset="100%" stopColor="#1b472d" />
          </radialGradient>
          <linearGradient id={`u8Ring-${uid}`} x1="20" y1="30" x2="160" y2="150" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFF2A8" />
            <stop offset="50%" stopColor="#ebb134" />
            <stop offset="100%" stopColor="#a36b0b" />
          </linearGradient>
        </defs>
        <ellipse cx="90" cy="162" rx="52" ry="10" fill="rgba(16,42,32,0.18)" />
        {/* Orbiting golden ATP energy arrows */}
        <path
          d="M36 96 A58 58 0 0 1 136 52"
          stroke={`url(#u8Ring-${uid})`}
          strokeWidth="12"
          strokeLinecap="round"
        />
        <polygon points="145,57 125,40 129,63" fill="#f5c65c" stroke="#8c5806" strokeWidth="2" strokeLinejoin="round" />
        <path
          d="M144 86 A58 58 0 0 1 46 130"
          stroke="#2f8e76"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <polygon points="36,125 57,140 53,117" fill="#5fd1b3" stroke="#16473a" strokeWidth="2" strokeLinejoin="round" />
        {/* Glossy Central Living Biosphere Sphere */}
        <circle cx="90" cy="90" r="42" fill={`url(#u8Orb-${uid})`} stroke="#e2f7d4" strokeWidth="3.5" />
        <path d="M64 76 C70 59, 92 52, 108 60" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" opacity="0.52" />
        {/* Sculpted Golden ATP Lightning Emblem */}
        <path
          d="M96 63 L75 94 H91 L84 119 L107 86 H91 Z"
          fill={`url(#u8Ring-${uid})`}
          stroke="#7d4c05"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <circle cx="42" cy="54" r="9" fill={`url(#u8Ring-${uid})`} stroke="#FFF4BE" strokeWidth="2" />
        <circle cx="140" cy="126" r="8" fill="#7be053" stroke="#e8ffd8" strokeWidth="2" />
      </svg>
    );
  }

  if (id === 'u9') {
    // Unit 9: 3D Erupting Tectonic Volcano & Separating Ocean Plates
    return (
      <svg viewBox="0 0 180 180" fill="none" className="masari-art-img w-full h-auto" aria-hidden="true">
        <defs>
          <linearGradient id={`u9Rock-${uid}`} x1="40" y1="54" x2="144" y2="152" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#6c7974" />
            <stop offset="50%" stopColor="#424e4a" />
            <stop offset="100%" stopColor="#262f2c" />
          </linearGradient>
          <linearGradient id={`u9Lava-${uid}`} x1="90" y1="22" x2="90" y2="140" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFF099" />
            <stop offset="42%" stopColor="#f59e2d" />
            <stop offset="100%" stopColor="#c94318" />
          </linearGradient>
          <linearGradient id={`u9Base-${uid}`} x1="20" y1="138" x2="160" y2="158" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#298da6" />
            <stop offset="100%" stopColor="#144d63" />
          </linearGradient>
        </defs>
        <ellipse cx="90" cy="162" rx="64" ry="11" fill="rgba(16,42,32,0.2)" />
        {/* Ocean crust slab base */}
        <path d="M18 140 Q90 128 162 140 L154 156 Q90 146 26 156 Z" fill={`url(#u9Base-${uid})`} stroke="#a7eaf5" strokeWidth="2.5" strokeLinejoin="round" />
        {/* Sculpted 3D Volcano Cone */}
        <path d="M26 144 L68 62 H112 L154 144 Q90 152 26 144 Z" fill={`url(#u9Rock-${uid})`} stroke="#212926" strokeWidth="3" strokeLinejoin="round" />
        <path d="M90 62 L112 62 L154 144 Q122 148 90 148 Z" fill="#1b2220" opacity="0.28" />
        {/* Specular basalt edge */}
        <path d="M40 132 L72 70" stroke="#9aa8a2" strokeWidth="3.5" strokeLinecap="round" opacity="0.55" />
        {/* Molten Magma Plume & Lava Rivers */}
        <path
          d="M74 62 Q90 14 106 62 Q100 84 114 108 Q103 94 94 116 Q88 94 74 106 Q82 82 74 62 Z"
          fill={`url(#u9Lava-${uid})`}
          stroke="#8a2c0e"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <ellipse cx="90" cy="63" rx="22" ry="7" fill="#f5b335" stroke="#8a2c0e" strokeWidth="2.2" />
        {/* Floating glossy lava droplets */}
        <circle cx="62" cy="36" r="7" fill="#f5b335" stroke="#fff2b2" strokeWidth="2" />
        <circle cx="118" cy="32" r="6" fill="#eb6c21" stroke="#ffe194" strokeWidth="1.8" />
        <circle cx="92" cy="22" r="5.5" fill="#fff2a6" />
      </svg>
    );
  }

  if (id === 'u10') {
    // Unit 10: 3D Cutaway Planet Earth Core (Crust, Mantle, Liquid Outer Core, Solid Inner Core)
    return (
      <svg viewBox="0 0 180 180" fill="none" className="masari-art-img w-full h-auto" aria-hidden="true">
        <defs>
          <radialGradient id={`u10Ocean-${uid}`} cx="32%" cy="30%" r="72%">
            <stop offset="0%" stopColor="#64e3f2" />
            <stop offset="52%" stopColor="#1d8db8" />
            <stop offset="100%" stopColor="#0f4c70" />
          </radialGradient>
          <radialGradient id={`u10Mantle-${uid}`} cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="#f08324" />
            <stop offset="100%" stopColor="#a83b14" />
          </radialGradient>
          <radialGradient id={`u10Core-${uid}`} cx="38%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#FFF9C4" />
            <stop offset="58%" stopColor="#f5c038" />
            <stop offset="100%" stopColor="#d47f0a" />
          </radialGradient>
        </defs>
        <ellipse cx="90" cy="162" rx="54" ry="10" fill="rgba(16,42,32,0.2)" />
        {/* Outer Earth Sphere */}
        <circle cx="90" cy="88" r="64" fill={`url(#u10Ocean-${uid})`} stroke="#d3f6fc" strokeWidth="3.5" />
        {/* Emerald Continents on Left Hemisphere */}
        <path d="M40 58 C54 46, 74 48, 82 60 C72 72, 64 84, 70 102 C56 108, 38 96, 36 78 Z" fill="#4e9c2e" stroke="#225342" strokeWidth="2" />
        <path d="M46 118 C60 112, 74 118, 84 134 C66 144, 48 134, 46 118 Z" fill="#63b83b" stroke="#225342" strokeWidth="2" />
        {/* 3D Cutaway Wedge (Top-Right Quadrant) revealing internal concentric layers */}
        <path d="M90 88 L90 24 A64 64 0 0 1 154 88 Z" fill={`url(#u10Mantle-${uid})`} stroke="#5e210a" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M90 88 L90 46 A42 42 0 0 1 132 88 Z" fill="#f09a29" stroke="#85350c" strokeWidth="2" />
        <path d="M90 88 L90 65 A23 23 0 0 1 113 88 Z" fill={`url(#u10Core-${uid})`} stroke="#8a5204" strokeWidth="2" />
        {/* Inner solid core glossy pearl */}
        <circle cx="90" cy="88" r="15" fill={`url(#u10Core-${uid})`} stroke="#FFF6C2" strokeWidth="2.2" />
        {/* Seismic wave pulse arcs */}
        <path d="M52 40 C62 32, 74 28, 84 28" stroke="#FFFFFF" strokeWidth="4.5" strokeLinecap="round" opacity="0.6" />
      </svg>
    );
  }

  // Unit 11 (or resilient fallback): 3D Colliding Plates & Folded Mountain Range
  return (
    <svg viewBox="0 0 180 180" fill="none" className="masari-art-img w-full h-auto" aria-hidden="true">
      <defs>
        <linearGradient id={`u11PeakA-${uid}`} x1="30" y1="54" x2="110" y2="148" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#4f9978" />
          <stop offset="55%" stopColor="#26634e" />
          <stop offset="100%" stopColor="#163b2f" />
        </linearGradient>
        <linearGradient id={`u11PeakB-${uid}`} x1="80" y1="36" x2="156" y2="148" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#3c8276" />
          <stop offset="55%" stopColor="#1d524c" />
          <stop offset="100%" stopColor="#113330" />
        </linearGradient>
        <linearGradient id={`u11Strata-${uid}`} x1="20" y1="134" x2="160" y2="156" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#d9a14a" />
          <stop offset="55%" stopColor="#9c6a2b" />
          <stop offset="100%" stopColor="#634018" />
        </linearGradient>
      </defs>
      <ellipse cx="90" cy="162" rx="64" ry="10" fill="rgba(16,42,32,0.2)" />
      {/* Folded geological strata base */}
      <path d="M18 140 Q54 122 90 138 T162 140 L156 154 Q90 162 24 154 Z" fill={`url(#u11Strata-${uid})`} stroke="#4a2e0e" strokeWidth="2.4" strokeLinejoin="round" />
      {/* Left Mountain Peak */}
      <path d="M22 142 L68 54 L114 142 Z" fill={`url(#u11PeakA-${uid})`} stroke="#14352a" strokeWidth="2.8" strokeLinejoin="round" />
      <path d="M55 79 L68 54 L81 79 L73 74 L68 81 L62 74 Z" fill="#f7fbf8" />
      {/* Taller Right Collision Mountain Peak */}
      <path d="M62 144 L114 34 L162 144 Z" fill={`url(#u11PeakB-${uid})`} stroke="#0f2b28" strokeWidth="2.8" strokeLinejoin="round" />
      <path d="M114 34 L162 144 H114 Z" fill="#091f1d" opacity="0.22" />
      <path d="M97 70 L114 34 L131 70 L121 63 L114 72 L106 63 Z" fill="#fffef8" />
      {/* Convergent tectonic arrows */}
      <path d="M28 110 H52 M45 103 L53 110 L45 117" stroke="#f5c65c" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M154 110 H130 M137 103 L129 110 L137 117" stroke="#f5c65c" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function UnitArt3D({ meta, awakeClass }: Props) {
  const [imgFailed, setImgFailed] = useState(false);
  const isSleeping = awakeClass === 'awake-0';

  return (
    <div className="relative flex w-full items-center justify-center">
      {isSleeping && (
        <span className="masari-zzz" aria-hidden="true">
          💤
        </span>
      )}
      {meta.artPng && !imgFailed ? (
        <img
          src={meta.artPng}
          alt={meta.artAlt}
          loading="lazy"
          decoding="async"
          onError={() => setImgFailed(true)}
          className="masari-art-img"
        />
      ) : (
        <SculptedUnitSvg id={meta.artSvgId ?? 'fallback'} />
      )}
    </div>
  );
}
