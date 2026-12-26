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
  /((?:C[¹²³⁴⁵⁶⁷⁸⁹⁰]*¹⁸O₂|H₂¹⁸O|¹⁸O)|(?:\([A-Za-z0-9]+(?:\s*,\s*[A-Za-z0-9]+)+\))|(?:[A-Z][A-Za-z0-9]*\s*\+\s*[A-Z][A-Za-z0-9]*(?:\s*→\s*[A-Za-z0-9,+ ]+)?)|(?:pH\s*=\s*\d+(?:[.,]\d+)?)|(?:NADP?H\s*,\s*H[⁺+])|(?:[+\-−]?\d+(?:[.,]\d+)?\s*(?:[\u00B5\u03BC]mol·L[⁻\-]¹|[\u00B5\u03BC]g\/mL|[\u00B5\u03BC]mol\/L|[\u00B5\u03BC]mol\/m²|mV|ms|[\u00B5\u03BC]M|mM|Hz|pA|°C|%|mg\/L|g\/dL|nmol\/L))|(?:[\u00B5\u03BC]mol·L[⁻\-]¹|[\u00B5\u03BC]g\/mL)|(?:[A-Z][A-Za-z0-9₂₃₄₆₁₂⁺⁻]*(?:\([A-Za-z0-9₂₃₄]+\))?(?:[–\-][A-Za-z][A-Za-z0-9₂₃₄₆₁₂⁺⁻]*(?:\([A-Za-z0-9₂₃₄]+\))?)+)|(?:[A-Za-z]{2,4}\d+\s*→\s*[A-Za-z]{2,4}\d*)|(?:[ACGTU]{3}\s*→\s*[ACGTU]{3})|(?:ADP\s*\+\s*Pi\s*→\s*ATP(?:\s*,\s*H[⁺+])?)|(?:NADPH,\s*H[⁺+]|NADH,\s*H[⁺+]|NADP[⁺+]|NAD[⁺+]|2-DG|O₂⁻|H₂O₂|C₆H₁₂O₆|C₃H₄O₃|HCO₃⁻|HC\*O₃⁻|C\*O₂|Cu²⁺|Zn²⁺|Ca²⁺|Na⁺|K⁺|Cl⁻|H⁺|e⁻|•OH)|(?:[A-Za-z][A-Za-z0-9*]*(?:[²³⁺⁻₂₃₊₋]|[+\-])+)|(?:\b(?:NADPH,\s*H|NADH,\s*H|NADP|NAD|ATP|ADP|Pi|GTP|DNA|ADN|ARNm|ARNt|ARNr|ARNv|ADNv|ARN|CO₂|O₂|H₂O|PPSE|PPSI|ONEC|Vmax|SIRT1|P53A?|RSV|PSII|PSI|Atz|QB|QA|GST|GSH|ASIC1a|PcTx1|PcTx2|Anti-Aβ|ATV-Aβ|Anti-A|TfR|Aβ|CMH\s*I|CMH|LTc|LT4|LT8|LB|TCR|CD4|CD8|Ig|Fc|SPA|SOD|ROS|EDA|BZP|CA1P|RuDP|RudiP|APG|Rubisco|NAGA|GalNAc|ML901|TyrRS|DCMU|VIH|gp120|Scn1a|GABA|Ach|Mtb|A1R|Ado|RIP|XP|Cys\d+|Ala)\b(?:\s*→\s*[A-Za-z0-9*⁺⁻²³₂₃,+]+)*))/g;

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
