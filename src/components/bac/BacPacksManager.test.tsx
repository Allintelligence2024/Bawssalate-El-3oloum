// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const installPack = vi.fn(async () => ({ packId: 'se-2018-2022' }));
const removePack = vi.fn(async () => {});
const getInstalledPack = vi.fn(async () => null);

vi.mock('../../utils/bacPackStorage', () => ({
  getInstalledPack: (...a: unknown[]) => getInstalledPack(...(a as [])),
  installPack: (...a: unknown[]) => installPack(...(a as [])),
  removePack: (...a: unknown[]) => removePack(...(a as [])),
  isOnline: () => true,
}));

vi.mock('../../config/bacPacks', () => ({
  BAC_PACKS: [
    { id: 'se-2018-2022', filiere: 'se', years: [2018, 2022], filename: 'se-2018-2022.zip', titleAr: 'حزمة 2018–2022 (المنهجية الحديثة)', sizeBytes: 1048576, figureCount: 3, subjects: ['2021-s1'], sha256: 'abc', version: '1' },
    { id: 'se-2013-2017', filiere: 'se', years: [2013, 2017], filename: 'se-2013-2017.zip', titleAr: 'حزمة 2013–2017 (أرشيف الأفكار)', noteAr: 'أفكار علمية ممتازة قبل إصلاح 2018', sizeBytes: 0, figureCount: 0, subjects: [], sha256: '', version: '0' },
  ],
  getPackMetaForEntry: () => null,
}));

import BacPacksManager from './BacPacksManager';

function monter(ui: React.ReactElement) {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const root: Root = createRoot(host);
  act(() => { root.render(ui); });
  return { host, root };
}

const roots: Root[] = [];
const hosts: HTMLElement[] = [];
afterEach(() => {
  for (const r of roots.splice(0)) act(() => r.unmount());
  for (const h of hosts.splice(0)) h.remove();
  document.body.innerHTML = '';
  vi.clearAllMocks();
});

describe('BacPacksManager', () => {
  it('shows SE packs, installs, then removes', async () => {
    const { host, root } = monter(<BacPacksManager ouvert onFermer={() => {}} filiere="se" />);
    roots.push(root); hosts.push(host);
    await act(async () => { await Promise.resolve(); await Promise.resolve(); });

    expect(host.querySelector('[data-testid="bac-pack-card-se-2018-2022"]')).toBeTruthy();
    expect(host.querySelector('[data-testid="bac-pack-card-se-2013-2017"]')).toBeTruthy();

    // 2013-2017 unavailable → قريبًا disabled
    const dispo = host.querySelector('[data-testid="bac-pack-install-se-2013-2017"]') as HTMLButtonElement;
    expect(dispo.disabled).toBe(true);
    expect(dispo.textContent).toContain('قريبًا');

    // install 2018-2022
    const btn = host.querySelector('[data-testid="bac-pack-install-se-2018-2022"]') as HTMLButtonElement;
    await act(async () => { btn.click(); await Promise.resolve(); await Promise.resolve(); });
    expect(installPack).toHaveBeenCalledTimes(1);
    expect(host.textContent).toContain('جاهز بدون إنترنت ✓');

    // remove
    const rm = host.querySelector('[data-testid="bac-pack-remove-se-2018-2022"]') as HTMLButtonElement;
    await act(async () => { rm.click(); await Promise.resolve(); await Promise.resolve(); });
    expect(removePack).toHaveBeenCalledWith('se-2018-2022');
    expect(host.textContent).not.toContain('جاهز بدون إنترنت ✓');
  });

  it('switches to M tab', async () => {
    const { host, root } = monter(<BacPacksManager ouvert onFermer={() => {}} filiere="se" />);
    roots.push(root); hosts.push(host);
    await act(async () => { await Promise.resolve(); await Promise.resolve(); });
    act(() => { (host.querySelector('[data-testid="bac-packs-tab-m"]') as HTMLButtonElement).click(); });
    expect(host.querySelector('[data-testid="bac-pack-card-m-2018-2022"]')).toBeNull(); // mocked packs only se
  });
});
