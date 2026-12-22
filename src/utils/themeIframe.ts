// جسر توحيد نظام التصميم (Design System Bridge) للإطارات المضمّنة ذات الأصل نفسه (LecteurLecon و AideBoussole).
// يضمن تطابق الخط (Cairo)، الألوان، الوضع الليلي/النهاري، وحجم الخط مع التطبيق الرئيسي دون استثناء.

export interface TokensIframe {
  theme: 'light' | 'dark';
  taillePx: string;
  bg: string;
  paper: string;
  ink: string;
  inkSoft: string;
  mute: string;
  line: string;
  primary: string;
  sageSoft: string;
  honeySoft: string;
  honeyInk: string;
  fontSans: string;
}

const DEFAULTS_LIGHT: TokensIframe = {
  theme: 'light',
  taillePx: '16px',
  bg: '#f6f6ee',
  paper: '#fffef8',
  ink: '#183d31',
  inkSoft: '#4e6557',
  mute: '#5c7367',
  line: '#dfe5d7',
  primary: '#225342',
  sageSoft: '#f3f8ef',
  honeySoft: '#f9f2e3',
  honeyInk: '#79531f',
  fontSans: '"Cairo", "IBM Plex Sans Arabic", "Segoe UI", Tahoma, sans-serif',
};

const DEFAULTS_DARK: TokensIframe = {
  theme: 'dark',
  taillePx: '16px',
  bg: '#0a0f0c',
  paper: '#131b16',
  ink: '#f8fafc',
  inkSoft: '#cbd5cd',
  mute: '#9aa39e',
  line: '#23322a',
  primary: '#7fb896',
  sageSoft: '#1a2e22',
  honeySoft: '#2a2418',
  honeyInk: '#f0dcb4',
  fontSans: '"Cairo", "IBM Plex Sans Arabic", "Segoe UI", Tahoma, sans-serif',
};

/** يبني ورقة CSS موحّدة تُحقَن داخل أي iframe من نفس الأصل لتوحيد الخط والألوان والوضع الليلي. */
export function construireCssIframe(tokens: TokensIframe): string {
  const estSombre = tokens.theme === 'dark';
  return `
    :root {
      --kunz-bg: ${tokens.bg};
      --kunz-paper: ${tokens.paper};
      --kunz-ink: ${tokens.ink};
      --kunz-ink-soft: ${tokens.inkSoft};
      --kunz-mute: ${tokens.mute};
      --kunz-line: ${tokens.line};
      --kunz-primary: ${tokens.primary};
      --kunz-sage-soft: ${tokens.sageSoft};
      --kunz-honey-soft: ${tokens.honeySoft};
      --kunz-honey-ink: ${tokens.honeyInk};
      --kunz-font: ${tokens.fontSans};
    }
    html {
      font-size: ${tokens.taillePx} !important;
      background-color: var(--kunz-bg) !important;
      color: var(--kunz-ink) !important;
    }
    body, button, input, select, textarea, h1, h2, h3, h4, p, li, td, th, span, a {
      font-family: var(--kunz-font) !important;
    }
    body {
      background-color: var(--kunz-bg) !important;
      color: var(--kunz-ink) !important;
      line-height: 1.75 !important;
    }
    ${
      estSombre
        ? `
      section, article, main, header, footer, .card, .box, .panel, .atlas-card, .atlas-head, table, blockquote {
        background-color: var(--kunz-paper) !important;
        color: var(--kunz-ink) !important;
        border-color: var(--kunz-line) !important;
      }
      p, li, td, th, dd, dt, label {
        color: var(--kunz-ink-soft) !important;
      }
      h1, h2, h3, h4, strong, b {
        color: var(--kunz-ink) !important;
      }
      a {
        color: var(--kunz-primary) !important;
      }
      img, svg {
        background-color: #fbfaf3;
        border-radius: 10px;
      }
    `
        : `
      .card, .box, .panel, .atlas-card {
        background-color: var(--kunz-paper) !important;
        border-color: var(--kunz-line) !important;
        border-radius: 16px !important;
      }
    `
    }
  `;
}

/** يقرأ الرموز الحية من جذر التطبيق (documentElement) مع بدائل آمنة. */
export function lireTokensActuels(): TokensIframe {
  if (typeof document === 'undefined' || typeof getComputedStyle === 'undefined') {
    return DEFAULTS_LIGHT;
  }
  const root = document.documentElement;
  const theme = root.dataset.theme === 'dark' ? 'dark' : 'light';
  const base = theme === 'dark' ? DEFAULTS_DARK : DEFAULTS_LIGHT;
  const cs = getComputedStyle(root);
  const val = (prop: string, fallback: string) => cs.getPropertyValue(prop).trim() || fallback;
  const t = root.dataset.taille ?? 'm';
  const taillePx = t === 's' ? '15px' : t === 'l' ? '18.5px' : '16px';

  return {
    theme,
    taillePx,
    bg: val('--color-bg', base.bg),
    paper: val('--color-paper', base.paper),
    ink: val('--color-ink', base.ink),
    inkSoft: val('--color-ink-soft', base.inkSoft),
    mute: val('--color-mute', base.mute),
    line: val('--color-line', base.line),
    primary: val('--color-primary', base.primary),
    sageSoft: val('--color-sage-soft', base.sageSoft),
    honeySoft: val('--color-honey-soft', base.honeySoft),
    honeyInk: val('--color-honey-ink', base.honeyInk),
    fontSans: val('--font-sans', base.fontSans),
  };
}

/** يحقن خط Cairo وورقة التوحيد داخل وثيقة iframe من نفس الأصل، ويحدّثها عند تغيّر السمة أو الحجم. */
export function synchroniserThemeIframe(doc: Document | null | undefined, cssExtra = ''): void {
  if (!doc || !doc.head || !doc.documentElement) return;
  const tokens = lireTokensActuels();
  doc.documentElement.dataset.theme = tokens.theme;
  doc.documentElement.dataset.taille = document.documentElement.dataset.taille ?? 'm';

  if (!doc.getElementById('kunz-cairo-font')) {
    const link = doc.createElement('link');
    link.id = 'kunz-cairo-font';
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=Cairo:wght@500;600;700;800;900&display=swap';
    doc.head.appendChild(link);
  }

  let style = doc.getElementById('kunz-ds-bridge') as HTMLStyleElement | null;
  if (!style) {
    style = doc.createElement('style');
    style.id = 'kunz-ds-bridge';
    doc.head.appendChild(style);
  }
  style.textContent = `${construireCssIframe(tokens)}\n${cssExtra}`;
}
