// جسر توحيد نظام التصميم (Design System Bridge) للإطارات المضمّنة ذات الأصل نفسه (LecteurLecon و AideBoussole).
// يضمن تطابق الخط (Cairo)، التباين WCAG AA (≥ 4.5:1) في الوضعين النهاري والليلي،
// الارتفاع التلقائي دون شريط تمرير مزدوج، وطيّ النصّ العلمي النموذجي افتراضيًا.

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
  inkSoft: '#31483c',
  mute: '#465e52',
  line: '#cfd9c6',
  primary: '#1f513f',
  sageSoft: '#edf4e8',
  honeySoft: '#f9f2e3',
  honeyInk: '#5f3f13',
  fontSans: '"Cairo", system-ui, -apple-system, "Segoe UI", Tahoma, sans-serif',
};

const DEFAULTS_DARK: TokensIframe = {
  theme: 'dark',
  taillePx: '16px',
  bg: '#0a0f0c',
  paper: '#131b16',
  ink: '#f8fafc',
  inkSoft: '#d7e2da',
  mute: '#b2bfb6',
  line: '#2a3c32',
  primary: '#86c59f',
  sageSoft: '#1b2b22',
  honeySoft: '#2b2416',
  honeyInk: '#f4e0b8',
  fontSans: '"Cairo", system-ui, -apple-system, "Segoe UI", Tahoma, sans-serif',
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
      --bg: ${tokens.bg};
      --surface: ${tokens.paper};
      --card: ${tokens.paper};
      --text: ${tokens.ink};
      --text-soft: ${tokens.inkSoft};
      --muted: ${tokens.mute};
      --border: ${tokens.line};
      --primary: ${tokens.primary};
    }
    html {
      font-size: ${tokens.taillePx} !important;
      background-color: var(--kunz-bg) !important;
      color: var(--kunz-ink) !important;
      overflow-y: hidden !important;
      overflow-x: hidden !important;
    }
    body {
      background-color: var(--kunz-bg) !important;
      color: var(--kunz-ink) !important;
      line-height: 1.75 !important;
      margin: 0 !important;
      padding: 10px 8px 18px !important;
      overflow-y: hidden !important;
      overflow-x: hidden !important;
      max-width: 100% !important;
      box-sizing: border-box !important;
    }
    body, button, input, select, textarea, h1, h2, h3, h4, p, li, td, th, span, a, summary {
      font-family: var(--kunz-font) !important;
    }
    .chapter-view, .container, main {
      max-width: 100% !important;
      padding-left: 0 !important;
      padding-right: 0 !important;
    }

    /* طيّ النصّ العلمي النموذجي افتراضيًا */
    details.kunz-bac-texte-details {
      margin: 12px 0 !important;
      border: 1px solid var(--kunz-line) !important;
      border-radius: 14px !important;
      background-color: var(--kunz-sage-soft) !important;
      color: var(--kunz-ink) !important;
      overflow: hidden !important;
    }
    details.kunz-bac-texte-details > summary {
      cursor: pointer !important;
      padding: 12px 14px !important;
      font-weight: 800 !important;
      font-size: 0.92rem !important;
      color: var(--kunz-ink) !important;
      background-color: var(--kunz-sage-soft) !important;
      list-style: none !important;
    }
    details.kunz-bac-texte-details > summary::-webkit-details-marker {
      display: none !important;
    }
    details.kunz-bac-texte-details[open] > summary {
      border-bottom: 1px solid var(--kunz-line) !important;
    }
    details.kunz-bac-texte-details > .scientific-text {
      border: none !important;
      margin: 0 !important;
      border-radius: 0 !important;
    }

    ${
      estSombre
        ? `
      html body .lesson-header,
      html body .header-ch1,
      html body .header-ch2,
      html body .header-ch3,
      html body header.lesson-header {
        background: var(--kunz-paper) !important;
        background-image: none !important;
        background-color: var(--kunz-paper) !important;
        border: 1px solid var(--kunz-line) !important;
        border-radius: 16px !important;
        color: var(--kunz-ink) !important;
      }
      html body .lesson-header *,
      html body .lesson-header h1,
      html body .lesson-header h2,
      html body .lesson-header h3,
      html body .lesson-header div,
      html body .lesson-header span,
      html body .lesson-header p,
      html body .lesson-header strong,
      html body .lesson-header em,
      html body .lesson-header .lesson-breadcrumb {
        color: var(--kunz-ink) !important;
        background-color: transparent !important;
        opacity: 1 !important;
      }
      html body .lesson-header .lesson-objectives,
      html body .lesson-objectives {
        background: var(--kunz-sage-soft) !important;
        background-color: var(--kunz-sage-soft) !important;
        border: 1px solid var(--kunz-line) !important;
        color: var(--kunz-ink) !important;
      }
      html body section,
      html body article,
      html body main,
      html body header,
      html body footer,
      html body .card,
      html body .box,
      html body .panel,
      html body .atlas-card,
      html body .atlas-head,
      html body .doc-visual,
      html body .interactive-box,
      html body .sim-box,
      html body .exp-detail-card,
      html body .miftah-encadre,
      html body .bac-tip,
      html body .conclusion-box,
      html body .analysis-box,
      html body .scientific-text,
      html body .text-part,
      html body .info-box,
      html body .step-card,
      html body .prob-box,
      html body .problem-box,
      html body .dna-strand,
      html body .rna-strand,
      html body #rnaStrand,
      html body table,
      html body tr,
      html body td,
      html body th,
      html body blockquote {
        background: var(--kunz-paper) !important;
        background-image: none !important;
        background-color: var(--kunz-paper) !important;
        color: var(--kunz-ink) !important;
        border-color: var(--kunz-line) !important;
      }
      html body .interactive-box,
      html body .sim-box,
      html body .exp-detail-card,
      html body .miftah-encadre,
      html body .bac-tip,
      html body .conclusion-box,
      html body .analysis-box,
      html body .dna-strand,
      html body .rna-strand,
      html body #rnaStrand {
        background-color: var(--kunz-sage-soft) !important;
        color: var(--kunz-ink) !important;
      }
      html body .interactive-box *,
      html body .sim-box *,
      html body .exp-detail-card *,
      html body .miftah-encadre *,
      html body .bac-tip *,
      html body .conclusion-box *,
      html body .analysis-box *,
      html body .scientific-text *,
      html body .text-part *,
      html body .card p,
      html body .card li,
      html body p,
      html body li,
      html body td,
      html body th,
      html body dd,
      html body dt,
      html body label {
        color: var(--kunz-ink-soft) !important;
      }
      html body h1,
      html body h2,
      html body h3,
      html body h4,
      html body strong,
      html body b,
      html body .section-title,
      html body .bac-tip-header {
        color: var(--kunz-ink) !important;
      }
      html body .btn-exp,
      html body .tab-btn,
      html body button {
        background-color: var(--kunz-paper) !important;
        color: var(--kunz-ink) !important;
        border-color: var(--kunz-line) !important;
      }
      html body .btn-exp.active,
      html body .tab-btn.active {
        background-color: #21513e !important;
        color: #f8fafc !important;
        border-color: var(--kunz-primary) !important;
      }
      html body .step-num {
        background-color: #21513e !important;
        color: #f8fafc !important;
      }
      html body .ltr-seq {
        color: var(--kunz-primary) !important;
        background-color: transparent !important;
      }
      html body a {
        color: var(--kunz-primary) !important;
      }
      html body img {
        background-color: #fbfaf3;
        border-radius: 10px;
      }
      html body svg {
        border-radius: 12px;
        max-width: 100% !important;
        height: auto !important;
      }
    `
        : `
      html body .lesson-header,
      html body .header-ch1,
      html body .header-ch2,
      html body .header-ch3,
      html body header.lesson-header {
        background: var(--kunz-sage-soft) !important;
        background-image: none !important;
        background-color: var(--kunz-sage-soft) !important;
        border: 1px solid var(--kunz-line) !important;
        border-radius: 16px !important;
        color: var(--kunz-ink) !important;
      }
      html body .lesson-header *,
      html body .lesson-header h1,
      html body .lesson-header h2,
      html body .lesson-header h3,
      html body .lesson-header div,
      html body .lesson-header span,
      html body .lesson-header p,
      html body .lesson-header strong,
      html body .lesson-header em,
      html body .lesson-header .lesson-breadcrumb {
        color: var(--kunz-ink) !important;
        opacity: 1 !important;
      }
      html body .lesson-header .lesson-objectives,
      html body .lesson-objectives {
        background: var(--kunz-paper) !important;
        background-color: var(--kunz-paper) !important;
        border: 1px solid var(--kunz-line) !important;
        color: var(--kunz-ink) !important;
      }
      html body .card,
      html body .box,
      html body .panel,
      html body .atlas-card {
        background-color: var(--kunz-paper) !important;
        color: var(--kunz-ink) !important;
        border-color: var(--kunz-line) !important;
        border-radius: 16px !important;
      }
      html body .doc-visual,
      html body .interactive-box,
      html body .sim-box,
      html body .exp-detail-card,
      html body .miftah-encadre,
      html body .bac-tip,
      html body .conclusion-box,
      html body .analysis-box,
      html body .scientific-text,
      html body .text-part,
      html body .dna-strand,
      html body .rna-strand,
      html body #rnaStrand {
        background: var(--kunz-sage-soft) !important;
        background-image: none !important;
        background-color: var(--kunz-sage-soft) !important;
        color: var(--kunz-ink) !important;
        border-color: var(--kunz-line) !important;
        border-radius: 14px !important;
      }
      html body .doc-visual *,
      html body .interactive-box *,
      html body .sim-box *,
      html body .exp-detail-card *,
      html body .miftah-encadre *,
      html body .bac-tip *,
      html body .conclusion-box *,
      html body .analysis-box *,
      html body .scientific-text *,
      html body .text-part *,
      html body .dna-strand,
      html body .rna-strand,
      html body #rnaStrand {
        color: var(--kunz-ink) !important;
      }
      html body .btn-exp,
      html body .tab-btn {
        background-color: var(--kunz-paper) !important;
        color: var(--kunz-ink) !important;
        border: 1px solid var(--kunz-line) !important;
      }
      html body .btn-exp.active,
      html body .tab-btn.active {
        background-color: var(--kunz-primary) !important;
        color: #fffef8 !important;
        border-color: var(--kunz-primary) !important;
      }
      html body .step-num {
        background-color: var(--kunz-primary) !important;
        color: #fffef8 !important;
      }
      html body .ltr-seq {
        color: var(--kunz-primary) !important;
        background-color: transparent !important;
      }
      html body p,
      html body li,
      html body td,
      html body th {
        color: var(--kunz-ink-soft) !important;
      }
      html body h1,
      html body h2,
      html body h3,
      html body h4,
      html body strong,
      html body b,
      html body .section-title,
      html body .bac-tip-header {
        color: var(--kunz-ink) !important;
      }
      html body svg {
        border-radius: 12px;
        max-width: 100% !important;
        height: auto !important;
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

/** يطوي كتل «النصّ العلمي النموذجي» الموسومة بـ data-bac-texte-scientifique="true" داخل عنصر details مغلق افتراضيًا. */
export function replierTextesScientifiquesIframe(doc: Document | null | undefined): void {
  if (!doc) return;
  const blocs = doc.querySelectorAll<HTMLElement>('[data-bac-texte-scientifique="true"]');
  for (const bloc of blocs) {
    if (bloc.closest('details.kunz-bac-texte-details')) continue;
    const details = doc.createElement('details');
    details.className = 'kunz-bac-texte-details';
    const summary = doc.createElement('summary');
    summary.textContent = '✍️ اقرأ النصّ العلمي النموذجي للباك';
    details.appendChild(summary);
    bloc.parentNode?.insertBefore(details, bloc);
    details.appendChild(bloc);
  }
}

/** يحقن خط Cairo وورقة التوحيد داخل وثيقة iframe من نفس الأصل، ويحدّثها عند تغيّر السمة أو الحجم. */
export function synchroniserThemeIframe(doc: Document | null | undefined, cssExtra = ''): void {
  if (!doc || !doc.head || !doc.documentElement) return;
  const tokens = lireTokensActuels();
  doc.documentElement.dataset.theme = tokens.theme;
  doc.documentElement.dataset.taille = document.documentElement.dataset.taille ?? 'm';

  if (!doc.getElementById('kunz-cairo-font')) {
    const fontStyle = doc.createElement('style');
    fontStyle.id = 'kunz-cairo-font';
    fontStyle.textContent = `
      @font-face {
        font-family: 'Cairo';
        font-style: normal;
        font-weight: 400 900;
        font-display: swap;
        src: url('/fonts/cairo-arabic.woff2') format('woff2');
        unicode-range: U+0600-06FF, U+0750-077F, U+0870-0891, U+0897-08E1, U+08E3-08FF, U+200C-200E, U+2010-2011, U+204F, U+2E41, U+FB50-FDFF, U+FE70-FE74, U+FE76-FEFC, U+102E0-102FB, U+10E60-10E7E, U+10EC2-10EC7, U+10EC9-10EEE, U+10EF0-10EFF, U+1EE00-1EE03, U+1EE05-1EE1F, U+1EE21-1EE22, U+1EE24, U+1EE27, U+1EE29-1EE32, U+1EE34-1EE37, U+1EE39, U+1EE3B, U+1EE42, U+1EE47, U+1EE49, U+1EE4B, U+1EE4D-1EE4F, U+1EE51-1EE52, U+1EE54, U+1EE57, U+1EE59, U+1EE5B, U+1EE5D, U+1EE5F, U+1EE61-1EE62, U+1EE64, U+1EE67-1EE6A, U+1EE6C-1EE72, U+1EE74-1EE77, U+1EE79-1EE7C, U+1EE7E, U+1EE80-1EE89, U+1EE8B-1EE9B, U+1EEA1-1EEA3, U+1EEA5-1EEA9, U+1EEAB-1EEBB, U+1EEF0-1EEF1;
      }
      @font-face {
        font-family: 'Cairo';
        font-style: normal;
        font-weight: 400 900;
        font-display: swap;
        src: url('/fonts/cairo-latin-ext.woff2') format('woff2');
        unicode-range: U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF;
      }
      @font-face {
        font-family: 'Cairo';
        font-style: normal;
        font-weight: 400 900;
        font-display: swap;
        src: url('/fonts/cairo-latin.woff2') format('woff2');
        unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;
      }
    `;
    doc.head.appendChild(fontStyle);
  }

  let style = doc.getElementById('kunz-ds-bridge') as HTMLStyleElement | null;
  if (!style) {
    style = doc.createElement('style');
    style.id = 'kunz-ds-bridge';
    doc.head.appendChild(style);
  }
  style.textContent = `${construireCssIframe(tokens)}\n${cssExtra}`;
  replierTextesScientifiquesIframe(doc);
}

/** يربط ارتفاع iframe تلقائيًا بمحتواه الداخلي دون شريط تمرير مزدوج، ويعيد دالة تنظيف. */
export function attacherAutoHauteurIframe(iframe: HTMLIFrameElement): () => void {
  const doc = iframe.contentDocument;
  if (!doc || !doc.documentElement || !doc.body) {
    return () => {};
  }

  let raf = 0;
  const mesurer = () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      const d = iframe.contentDocument;
      if (!d || !d.documentElement || !d.body) return;
      const hauteur = Math.max(d.documentElement.scrollHeight, d.body.scrollHeight);
      if (hauteur > 0) {
        iframe.style.height = `${Math.ceil(hauteur) + 16}px`;
      }
    });
  };

  mesurer();
  const t1 = window.setTimeout(mesurer, 120);
  const t2 = window.setTimeout(mesurer, 450);

  let resizeObserver: ResizeObserver | null = null;
  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(mesurer);
    resizeObserver.observe(doc.body);
  }

  let mutationObserver: MutationObserver | null = null;
  if (typeof MutationObserver !== 'undefined') {
    mutationObserver = new MutationObserver(mesurer);
    mutationObserver.observe(doc.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['open', 'class', 'style'],
    });
  }

  const surClic = () => window.setTimeout(mesurer, 30);
  doc.addEventListener('click', surClic);
  doc.addEventListener('toggle', mesurer, true);
  window.addEventListener('resize', mesurer);

  const imgs = [...doc.querySelectorAll('img')];
  for (const img of imgs) {
    if (!img.complete) img.addEventListener('load', mesurer, { once: true });
  }

  return () => {
    cancelAnimationFrame(raf);
    window.clearTimeout(t1);
    window.clearTimeout(t2);
    resizeObserver?.disconnect();
    mutationObserver?.disconnect();
    doc.removeEventListener('click', surClic);
    doc.removeEventListener('toggle', mesurer, true);
    window.removeEventListener('resize', mesurer);
  };
}
