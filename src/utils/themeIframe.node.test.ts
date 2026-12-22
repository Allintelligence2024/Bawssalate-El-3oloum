import { test } from 'vitest';
import assert from 'node:assert/strict';
import {
  attacherAutoHauteurIframe,
  construireCssIframe,
  type TokensIframe,
} from './themeIframe';

const SAMPLE_LIGHT: TokensIframe = {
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
  fontSans: '"Cairo", sans-serif',
};

const SAMPLE_DARK: TokensIframe = {
  ...SAMPLE_LIGHT,
  theme: 'dark',
  taillePx: '18.5px',
  bg: '#0a0f0c',
  paper: '#131b16',
  ink: '#f8fafc',
  inkSoft: '#d7e2da',
  mute: '#b2bfb6',
  line: '#2a3c32',
  primary: '#86c59f',
  sageSoft: '#1b2b22',
};

test('construireCssIframe injects unified Cairo font, light tokens, and neutralizes dark legacy blocks', () => {
  const css = construireCssIframe(SAMPLE_LIGHT);
  assert.ok(css.includes('"Cairo", sans-serif'));
  assert.ok(css.includes('--kunz-bg: #f6f6ee;'));
  assert.ok(css.includes('font-size: 16px !important;'));
  assert.ok(css.includes('overflow-y: hidden !important;'));
  assert.ok(css.includes('html body .lesson-header'));
  assert.ok(css.includes('html body .interactive-box'));
  assert.ok(css.includes('html body .miftah-encadre'));
  assert.ok(css.includes('details.kunz-bac-texte-details'));
});

test('construireCssIframe switches surfaces cleanly in dark mode and overrides gradients/boxes', () => {
  const css = construireCssIframe(SAMPLE_DARK);
  assert.ok(css.includes('--kunz-bg: #0a0f0c;'));
  assert.ok(css.includes('--kunz-paper: #131b16;'));
  assert.ok(css.includes('font-size: 18.5px !important;'));
  assert.ok(css.includes('background-image: none !important;'));
  assert.ok(css.includes('html body .lesson-header *'));
  assert.ok(css.includes('html body .miftah-encadre'));
  assert.ok(css.includes('html body img'));
});

test('attacherAutoHauteurIframe returns a safe cleanup function even without contentDocument', () => {
  const fakeIframe = { contentDocument: null } as unknown as HTMLIFrameElement;
  const cleanup = attacherAutoHauteurIframe(fakeIframe);
  assert.equal(typeof cleanup, 'function');
  cleanup();
});
