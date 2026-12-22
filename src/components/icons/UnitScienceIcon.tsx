// 11 أيقونات علمية جاهزة للـ 3D WebP (/assets/units/u1.webp..u11.webp) مع بديل SVG ثنائي اللون حسب المجال.
// خفيفة (< 10 Ko)، واضحة في الوضعين النهاري والليلي، وبصفر أخطاء 404 قبل إضافة ملفات WebP ثلاثية الأبعاد.

import React, { useEffect, useState } from 'react';

export type UnitScienceIconSize = 'sm' | 'md' | 'lg' | number;

interface DomainTheme {
  bg: string;
  border: string;
  primary: string;
  accent: string;
}

const DOMAIN_THEME: Record<'d1' | 'd2' | 'd3', { default: DomainTheme; hero: DomainTheme }> = {
  d1: {
    default: {
      bg: 'bg-emerald-500/12 dark:bg-emerald-400/12',
      border: 'border-emerald-600/20 dark:border-emerald-300/20',
      primary: 'text-emerald-700 dark:text-emerald-300',
      accent: 'text-cyan-600 dark:text-cyan-300',
    },
    hero: {
      bg: 'bg-emerald-400/14',
      border: 'border-emerald-300/25',
      primary: 'text-emerald-200',
      accent: 'text-cyan-300',
    },
  },
  d2: {
    default: {
      bg: 'bg-amber-500/12 dark:bg-amber-400/12',
      border: 'border-amber-600/20 dark:border-amber-300/20',
      primary: 'text-amber-700 dark:text-amber-300',
      accent: 'text-emerald-600 dark:text-emerald-300',
    },
    hero: {
      bg: 'bg-amber-400/14',
      border: 'border-amber-300/30',
      primary: 'text-amber-200',
      accent: 'text-emerald-300',
    },
  },
  d3: {
    default: {
      bg: 'bg-orange-500/12 dark:bg-orange-400/12',
      border: 'border-orange-600/20 dark:border-orange-300/20',
      primary: 'text-orange-700 dark:text-orange-300',
      accent: 'text-slate-600 dark:text-slate-300',
    },
    hero: {
      bg: 'bg-orange-400/14',
      border: 'border-orange-300/30',
      primary: 'text-orange-200',
      accent: 'text-slate-200',
    },
  },
};

function getDomainKey(uniteId: string): 'd1' | 'd2' | 'd3' {
  const num = Number(uniteId.replace(/\D/g, ''));
  if (num >= 9) return 'd3';
  if (num >= 6) return 'd2';
  return 'd1';
}

function resolvePixelSize(size: UnitScienceIconSize): number {
  if (typeof size === 'number' && Number.isFinite(size)) return size;
  if (size === 'sm') return 40;
  if (size === 'lg') return 56;
  return 48;
}

function getAvailable3DWebpSrc(uniteId: string): string | null {
  try {
    if (typeof __UNIT_3D_ICONS__ !== 'undefined' && __UNIT_3D_ICONS__) {
      const found = __UNIT_3D_ICONS__[uniteId.toLowerCase()];
      if (typeof found === 'string' && found.length > 0) return found;
    }
  } catch {
    // بيئة اختبار بدون متغيّر Vite
  }
  return null;
}

interface UnitFallbackSvgProps {
  uniteId: string;
  primaryClass: string;
  accentClass: string;
  sizePx: number;
}

function UnitFallbackSvg({ uniteId, primaryClass, accentClass, sizePx }: UnitFallbackSvgProps) {
  const svgPx = Math.max(24, Math.round(sizePx * 0.88));
  return (
    <svg
      width={svgPx}
      height={svgPx}
      viewBox="0 0 44 44"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={primaryClass}
    >
      {(() => {
        switch (uniteId) {
          // u1: تركيب البروتين — لولب مزدوج ADN + شريط ARNm بلون ثانٍ
          case 'u1':
            return (
              <>
                <path d="M14 8c0 6 16 6 16 14s-16 8-16 14" />
                <path d="M30 8c0 6-16 6-16 14s16 8 16 14" className={accentClass} opacity="0.9" />
                <line x1="16" y1="11.5" x2="28" y2="11.5" />
                <line x1="18.5" y1="16" x2="25.5" y2="16" className={accentClass} />
                <line x1="18.5" y1="28" x2="25.5" y2="28" className={accentClass} />
                <line x1="16" y1="32.5" x2="28" y2="32.5" />
                <circle cx="22" cy="22" r="2.3" fill="currentColor" stroke="none" className={accentClass} />
              </>
            );

          // u2: البنية والوظيفة — سلسلة ببتيدية مطويّة ثلاثية الأبعاد + جسر ثنائي الكبريت
          case 'u2':
            return (
              <>
                <path d="M10 27c0-7 5-15 11-15s6 9 11 9 5-6 3-10" />
                <path
                  d="M12 31c5 4 14 4 19-2 3-3.5 3-8.5-1-10.5"
                  fill="currentColor"
                  fillOpacity="0.12"
                />
                <line x1="17" y1="19" x2="27" y2="26" strokeDasharray="2.5 2.5" className={accentClass} />
                <circle cx="17" cy="19" r="2.3" fill="currentColor" stroke="none" className={accentClass} />
                <circle cx="27" cy="26" r="2.3" fill="currentColor" stroke="none" className={accentClass} />
              </>
            );

          // u3: النشاط الإنزيمي — إنزيم بموقع فعّال يتكامل بنيويًا مع الركيزة
          case 'u3':
            return (
              <>
                <path
                  d="M22 10a12 12 0 1 0 11.4 15.7l-7.2-3.7 7.2-3.7A12 12 0 0 0 22 10z"
                  fill="currentColor"
                  fillOpacity="0.14"
                />
                <polygon
                  points="35,17 28.5,22 35,27 37.5,22"
                  className={accentClass}
                  fill="currentColor"
                  fillOpacity="0.28"
                />
              </>
            );

          // u4: الدفاع عن الذات — درع مناعي يضمّ جسمًا مضادًا Y
          case 'u4':
            return (
              <>
                <path
                  d="M22 7l12 4.5v9.5c0 7.5-5 13-12 16-7-3-12-8.5-12-16v-9.5L22 7z"
                  fill="currentColor"
                  fillOpacity="0.13"
                />
                <g className={accentClass}>
                  <path d="M22 30v-8.5" />
                  <path d="M22 21.5L15.5 15" />
                  <path d="M22 21.5L28.5 15" />
                  <circle cx="15.5" cy="15" r="1.7" fill="currentColor" stroke="none" />
                  <circle cx="28.5" cy="15" r="1.7" fill="currentColor" stroke="none" />
                </g>
              </>
            );

          // u5: الاتصال العصبي — نهاية عصبية وفراغ مشبكي وحويصلات المبلّغ
          case 'u5':
            return (
              <>
                <path
                  d="M9 17h8c3 0 5-2.5 5-5.5v19c0-3-2-5.5-5-5.5H9"
                  fill="currentColor"
                  fillOpacity="0.13"
                />
                <path d="M35 12c-3.5 3-3.5 17 0 20" />
                <g className={accentClass}>
                  <circle cx="26.5" cy="18" r="1.7" fill="currentColor" stroke="none" />
                  <circle cx="29" cy="22" r="1.7" fill="currentColor" stroke="none" />
                  <circle cx="26.5" cy="26" r="1.7" fill="currentColor" stroke="none" />
                  <path d="M12.5 21h4.5l-1.5 3.5" strokeWidth="1.7" />
                </g>
              </>
            );

          // u6: التركيب الضوئي — صانعة خضراء/ورقة وشعاع ضوئي
          case 'u6':
            return (
              <>
                <path
                  d="M33 11C21 11 11 19 11 32c13 0 22-9 22-21z"
                  className={accentClass}
                  fill="currentColor"
                  fillOpacity="0.16"
                />
                <path d="M11 32c5-5 11-11 19-17" className={accentClass} />
                <line x1="17" y1="26" x2="17" y2="21.5" className={accentClass} />
                <line x1="21.5" y1="22.5" x2="26.5" y2="22.5" className={accentClass} />
                <circle cx="13.5" cy="13.5" r="2.2" fill="currentColor" stroke="none" />
                <path d="M13.5 8.5v1.5M8.5 13.5H10M10 10l1.1 1.1" strokeWidth="1.5" />
              </>
            );

          // u7: التنفّس الخلوي وإنتاج ATP — ميتوكوندريا بأعراف داخلية وشرارة ATP
          case 'u7':
            return (
              <>
                <rect
                  x="8.5"
                  y="13.5"
                  width="27"
                  height="17"
                  rx="8.5"
                  fill="currentColor"
                  fillOpacity="0.13"
                />
                <path
                  d="M13 22c1.2-3.8 2.8-3.8 4 0s2.8 3.8 4 0 2.8-3.8 4 0 2.8 3.8 4 0 2-3.5 2.5-1.5"
                  className={accentClass}
                />
                <path d="M23.5 8l-2.5 4h2.5l-1 3.5" strokeWidth="1.7" />
              </>
            );

          // u8: توظيف المكتسبات الطاقوية — دورة الطاقة والمادة الخلوية
          case 'u8':
            return (
              <>
                <path d="M31.5 17.5A10.5 10.5 0 0 0 13 15.5" className={accentClass} />
                <polyline points="12.5,11.5 13,15.8 17.2,15.3" className={accentClass} />
                <path d="M12.5 26.5A10.5 10.5 0 0 0 31 28.5" />
                <polyline points="31.5,32.5 31,28.2 26.8,28.7" />
                <polygon
                  points="23,16.5 18.5,23 22,23 21,27.5 25.5,21 22,21"
                  fill="currentColor"
                  stroke="none"
                />
              </>
            );

          // u9: النشاط التكتوني للصفائح — صفائح متباعدة مع تيار صاعد
          case 'u9':
            return (
              <>
                <path d="M8 21h10l2.5 6H8z" className={accentClass} fill="currentColor" fillOpacity="0.16" />
                <path d="M36 21H26l-2.5 6H36z" className={accentClass} fill="currentColor" fillOpacity="0.16" />
                <path d="M16 14.5h-6M12.5 12l-2.5 2.5 2.5 2.5" className={accentClass} />
                <path d="M28 14.5h6M31.5 12l2.5 2.5-2.5 2.5" className={accentClass} />
                <path d="M22 34v-8.5M19.5 28L22 25.5 24.5 28" />
              </>
            );

          // u10: بنية الكرة الأرضية — مقطع عرضي لطبقات الأرض
          case 'u10':
            return (
              <>
                <circle cx="22" cy="22" r="13" className={accentClass} fill="currentColor" fillOpacity="0.10" />
                <circle cx="22" cy="22" r="8.2" strokeDasharray="3 2" />
                <circle cx="22" cy="22" r="3.6" fill="currentColor" fillOpacity="0.4" />
                <path d="M22 9v13l11.2 6.5" className={accentClass} />
                <path d="M13 18.5c2-1.8 4-1.8 6 0" strokeWidth="1.5" />
              </>
            );

          // u11: البنيات الجيولوجية الناتجة عن النشاط التكتوني — طيّات جبلية وفالق
          case 'u11':
          default:
            return (
              <>
                <path
                  d="M8 32l8-14 5.5 7 6.5-11 8 18H8z"
                  className={accentClass}
                  fill="currentColor"
                  fillOpacity="0.16"
                />
                <path d="M11.5 28.5c3.5-4 7-4 10.5 0s7 4 10.5 0" />
                <line x1="25.5" y1="14" x2="19.5" y2="33" strokeDasharray="2.5 2" />
              </>
            );
        }
      })()}
    </svg>
  );
}

export interface UnitScienceIconProps {
  uniteId: string;
  size?: UnitScienceIconSize;
  variant?: 'default' | 'hero';
  className?: string;
}

export const UnitScienceIcon: React.FC<UnitScienceIconProps> = ({
  uniteId,
  size = 48,
  variant = 'default',
  className = '',
}) => {
  const [webpFailed, setWebpFailed] = useState(false);
  const pixelSize = resolvePixelSize(size);
  const theme = DOMAIN_THEME[getDomainKey(uniteId)][variant];
  const webpSrc = getAvailable3DWebpSrc(uniteId);

  useEffect(() => {
    setWebpFailed(false);
  }, [uniteId]);

  const showWebp = Boolean(webpSrc) && !webpFailed;

  return (
    <div
      data-testid={`unit-science-icon-${uniteId}`}
      style={{ width: pixelSize, height: pixelSize }}
      className={`shrink-0 rounded-2xl border flex items-center justify-center overflow-hidden ${theme.bg} ${theme.border} ${className}`}
      aria-hidden="true"
    >
      {showWebp && webpSrc ? (
        <img
          src={webpSrc}
          alt=""
          width={pixelSize}
          height={pixelSize}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setWebpFailed(true)}
          className="h-full w-full object-contain p-1 drop-shadow-sm"
        />
      ) : (
        <UnitFallbackSvg
          uniteId={uniteId}
          primaryClass={theme.primary}
          accentClass={theme.accent}
          sizePx={pixelSize}
        />
      )}
    </div>
  );
};

export default UnitScienceIcon;
