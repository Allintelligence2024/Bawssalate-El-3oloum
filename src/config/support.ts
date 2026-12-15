// الإعدادات المركزية للدعم الفني وروابط الخصوصية وإصدار التطبيق.
// لا تحتوي على أيّ أسرار أو مفاتيح خاصّة.

export const APP_VERSION: string =
  typeof __APP_VERSION__ === 'string' && __APP_VERSION__.trim()
    ? __APP_VERSION__
    : '0.13.0';

// TODO: remplacer par le vrai email avant déploiement
export const SUPPORT_EMAIL = 'support@bawssalate-el-3oloum.dz';

// اختياري: عند تعبئة رابط https (واتساب أو تيليغرام) يأخذ الأولوية؛ وإلا يُستعمل mailto تلقائيًّا.
export const SUPPORT_WHATSAPP_OR_TG_URL = '';

export const PRIVACY_POLICY_VERSION = '2026-12-v1';
export const PRIVACY_URL = '/privacy.html';

export const INDEPENDENCE_NOTICE_AR =
  'بوصلة العلوم تطبيق مراجعة مستقلّ غير تابع لوزارة التربية الوطنية أو ONEC.';

export interface SupportReportContext {
  screen?: string;
  sujetId?: string;
  ex?: number;
  supportCode?: string;
}

function nettoyerChamp(valeur: string | undefined, maxLen = 64): string {
  if (!valeur) return '';
  return valeur.replace(/[\r\n<>]/g, ' ').trim().slice(0, maxLen);
}

function estUrlHttpsSure(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * يبني رابط إبلاغ/دعم مُعبّأ مسبقًا (إصدار التطبيق + الشاشة/الموضوع + رمز الدعم المجهول)
 * حتى لا يضطر التلميذ لشرح مشكلته التقنية يدويًّا.
 */
export function buildSupportReportUrl(contexte?: SupportReportContext): string {
  const screen = nettoyerChamp(contexte?.screen, 48);
  const sujetId = nettoyerChamp(contexte?.sujetId, 32);
  const ex =
    typeof contexte?.ex === 'number' && Number.isInteger(contexte.ex) && contexte.ex >= 1 && contexte.ex <= 10
      ? contexte.ex
      : undefined;
  const supportCode = nettoyerChamp(contexte?.supportCode, 16);

  const lignes: string[] = [
    'السلام عليكم، أودّ الإبلاغ عن ملاحظة أو طلب مساعدة في بوصلة العلوم:',
    '',
    'وصف الملاحظة: ',
    '',
    '--- معلومات تقنية تلقائية (مجهولة الهوية) ---',
    `الإصدار: ${APP_VERSION}`,
  ];

  if (screen) lignes.push(`الشاشة: ${screen}`);
  if (sujetId) lignes.push(`الموضوع: ${sujetId}${ex ? ` · التمرين ${ex}` : ''}`);
  else if (ex) lignes.push(`التمرين: ${ex}`);
  if (supportCode) lignes.push(`رمز الدعم: ${supportCode}`);

  const corps = lignes.join('\n');
  const objet = sujetId
    ? `بلاغ علمي/تقني — بوصلة العلوم (${sujetId}${ex ? ` Ex${ex}` : ''})`
    : `دعم بوصلة العلوم v${APP_VERSION}${supportCode ? ` [${supportCode}]` : ''}`;

  const canalDirect = SUPPORT_WHATSAPP_OR_TG_URL.trim();
  if (canalDirect && estUrlHttpsSure(canalDirect)) {
    const sep = canalDirect.includes('?') ? '&' : '?';
    return `${canalDirect}${sep}text=${encodeURIComponent(corps)}`;
  }

  return `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(objet)}&body=${encodeURIComponent(corps)}`;
}
