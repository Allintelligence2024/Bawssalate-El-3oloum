import type { ReactNode } from 'react';

interface BdiLtrProps {
  children: ReactNode;
  className?: string;
}

/**
 * عزل اتّجاه الرموز العلمية، المعادلات، العلامات (/20)، والوحدات داخل سطر عربي RTL
 * لمنع انقلاب الإشارات مثل NAD⁺ → +NAD أو +3 XP → XP 3 + أو 7/20؟ → ؟7/20.
 */
export function BdiLtr({ children, className = '' }: BdiLtrProps) {
  return (
    <bdi
      dir="ltr"
      style={{ unicodeBidi: 'isolate', direction: 'ltr' }}
      className={`inline-block whitespace-nowrap [direction:ltr] [unicode-bidi:isolate] ${className}`.trim()}
    >
      {children}
    </bdi>
  );
}

/**
 * تنسيق تلقائي للنصوص العلمية العربية المختلطة برموز كيميائية/وحدات/أسهم لاتينية
 * (مثل NAD⁺، Na⁺، Ca²⁺، ADP+Pi → ATP, H⁺، +30 mV، −70 mV، /20، ONEC)
 * بحيث تُعزل كلّ صيغة علمية داخل `<BdiLtr>` دون تغيير البيانات الخام.
 */
const SCIENTIFIC_TOKEN_RE =
  /((?:ADP\s*\+\s*Pi\s*→\s*ATP(?:\s*,\s*H[⁺+])?)|(?:[+\-−]?\d+(?:[.,]\d+)?\s*(?:mV|ms|µM|mM|Hz|pA|°C|%|mg\/L))|(?:pH\s*=\s*\d+(?:[.,]\d+)?)|(?:[A-Za-z][A-Za-z0-9*]*(?:[²³⁺⁻₂₃₊₋]|[+\-])+)|(?:\b(?:NADP[⁺+]?|NADPH,H[⁺+]?|NADH,H[⁺+]?|NAD[⁺+]?|ATP|ADP|Pi|DNA|ADN|ARNm|ARNt|ARNr|ARN|HC\*O₃⁻|C\*O₂|CO₂|O₂|H₂O|H⁺|Na⁺|K⁺|Ca²⁺|Cl⁻|PPSE|PPSI|ONEC|Vmax|SIRT1|P53|RSV|PSII|PSI|Atz|QB|QA|GST|ASIC1a|PcTx1|PcTx2|Anti-Aβ|ATV-Aβ|TfR|Aβ|CMH|LTc|LT4|LT8|LB|TCR|Ig|Fc|SPA|SOD|ROS|BZP|CA1P|RuDP|APG|XP)\b(?:\s*→\s*[A-Za-z0-9*⁺⁻²³₂₃,+]+)*))/g;

export function ScientificText({ text, className }: { text: string; className?: string }) {
  if (!text) return null;
  const parts = text.split(SCIENTIFIC_TOKEN_RE);
  if (parts.length === 1) {
    return className ? <span className={className}>{text}</span> : <>{text}</>;
  }
  return (
    <span className={className}>
      {parts.map((part, idx) =>
        idx % 2 === 1 ? (
          <BdiLtr key={idx}>{part}</BdiLtr>
        ) : (
          <span key={idx}>{part}</span>
        ),
      )}
    </span>
  );
}
