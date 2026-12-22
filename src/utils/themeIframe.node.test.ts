import { test } from 'vitest';
import assert from 'node:assert/strict';
import { construireCssIframe, type TokensIframe } from './themeIframe';

const SAMPLE_LIGHT: TokensIframe = {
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
  fontSans: '"Cairo", sans-serif',
};

const SAMPLE_DARK: TokensIframe = {
  ...SAMPLE_LIGHT,
  theme: 'dark',
  taillePx: '18.5px',
  bg: '#0a0f0c',
  paper: '#131b16',
  ink: '#f8fafc',
};

test('construireCssIframe injects unified Cairo font and light tokens', () => {
  const css = construireCssIframe(SAMPLE_LIGHT);
  assert.ok(css.includes('"Cairo", sans-serif'));
  assert.ok(css.includes('--kunz-bg: #f6f6ee;'));
  assert.ok(css.includes('font-size: 16px !important;'));
});

test('construireCssIframe switches surfaces cleanly in dark mode and preserves diagram readability', () => {
  const css = construireCssIframe(SAMPLE_DARK);
  assert.ok(css.includes('--kunz-bg: #0a0f0c;'));
  assert.ok(css.includes('--kunz-paper: #131b16;'));
  assert.ok(css.includes('font-size: 18.5px !important;'));
  assert.ok(css.includes('img, svg'));
});
