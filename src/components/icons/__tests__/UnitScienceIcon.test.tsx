// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { UnitScienceIcon } from '../UnitScienceIcon';

const UNIT_IDS = ['u1', 'u2', 'u3', 'u4', 'u5', 'u6', 'u7', 'u8', 'u9', 'u10', 'u11'] as const;

let root: Root | undefined;
let host: HTMLDivElement | undefined;

afterEach(async () => {
  if (root) await act(async () => root!.unmount());
  root = undefined;
  host?.remove();
  host = undefined;
  delete (globalThis as Record<string, unknown>).__UNIT_3D_ICONS__;
});

describe('UnitScienceIcon 3D WebP assets & rendering', () => {
  it('ships valid lightweight 3D WebP files for all 11 units (u1..u11)', () => {
    const dir = join(process.cwd(), 'public/assets/units');
    for (const id of UNIT_IDS) {
      const filePath = join(dir, `${id}.webp`);
      expect(existsSync(filePath), `${id}.webp should exist`).toBe(true);
      const size = statSync(filePath).size;
      expect(size, `${id}.webp should stay compact (<= 25 Ko)`).toBeLessThanOrEqual(25 * 1024);
      expect(size).toBeGreaterThan(1024);
      const header = readFileSync(filePath).subarray(0, 12);
      expect(header.subarray(0, 4).toString('ascii')).toBe('RIFF');
      expect(header.subarray(8, 12).toString('ascii')).toBe('WEBP');
    }
  });

  it('renders <img> pointing to /assets/units/uX.webp when __UNIT_3D_ICONS__ is populated', async () => {
    (globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
    (globalThis as Record<string, unknown>).__UNIT_3D_ICONS__ = Object.fromEntries(
      UNIT_IDS.map((id) => [id, `/assets/units/${id}.webp`]),
    );

    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);

    await act(async () => {
      root!.render(
        createElement(
          'div',
          null,
          UNIT_IDS.map((id) => createElement(UnitScienceIcon, { key: id, uniteId: id, size: 48 })),
        ),
      );
    });

    for (const id of UNIT_IDS) {
      const box = host.querySelector(`[data-testid="unit-science-icon-${id}"]`);
      expect(box, `container for ${id}`).toBeTruthy();
      const img = box?.querySelector('img');
      expect(img, `3D img for ${id}`).toBeTruthy();
      expect(img?.getAttribute('src')).toBe(`/assets/units/${id}.webp`);
      expect(img?.getAttribute('referrerpolicy')).toBe('no-referrer');
      expect(box?.querySelector('svg')).toBeNull();
    }
  });

  it('falls back cleanly to inline SVG when a 3D WebP mapping is absent', async () => {
    (globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
    (globalThis as Record<string, unknown>).__UNIT_3D_ICONS__ = {};

    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);

    await act(async () => {
      root!.render(createElement(UnitScienceIcon, { uniteId: 'u1', size: 'lg', variant: 'hero' }));
    });

    const box = host.querySelector('[data-testid="unit-science-icon-u1"]');
    expect(box?.querySelector('img')).toBeNull();
    expect(box?.querySelector('svg')).toBeTruthy();
  });
});
