// @vitest-environment jsdom
// أربعة أبواب موحّدة لتلميذ البكالوريا: اليوم · الوحدات · الباك والمنهجية · مستواي.
import { afterEach, describe, expect, it } from 'vitest';
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';

let root: Root | undefined;
let zone: HTMLDivElement | undefined;

afterEach(async () => {
  if (root) await act(async () => root!.unmount());
  root = undefined;
  zone?.remove();
  zone = undefined;
  document.documentElement.removeAttribute('data-theme');
  localStorage.clear();
  sessionStorage.clear();
});

function vider(ms = 0) {
  return act(async () => { await new Promise((r) => setTimeout(r, ms)); });
}

function boutons(): HTMLButtonElement[] {
  return [...zone!.querySelectorAll('nav[aria-label="أبواب البوصلة"] button')] as HTMLButtonElement[];
}

describe('أبواب البوصلة الأربعة الموحّدة', () => {
  it('تعرض أربعة أبواب واضحة وتفتح الباك والمنهجية بتبويبات منظّمة بلا تكرار', async () => {
    (globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
    const { etatVierge } = await import('../types');
    const email = 'portes@example.invalid';
    localStorage.setItem('murajih_svt_v1', JSON.stringify({
      ...etatVierge(),
      onboarding: {
        termine: true,
        uniteDepart: 'u3',
        obstaclePrincipal: 'methodologie',
        dateConfig: '2026-12-05T00:00:00.000Z',
      },
      compte: { email, jeton: 'jeton-fictif-valide', wilaya: '31', daira: '01', creeLe: '2026-01-01' },
      consentementSync: false, consentementSyncDecideLe: '2026-01-01', diagnosticDecideLe: '2026-01-01',
    }));
    sessionStorage.setItem('kunz_demarrage', '1');
    sessionStorage.setItem('kunz_session_v1', email);

    const { default: App } = await import('../App');
    zone = document.createElement('div');
    document.body.append(zone);
    root = createRoot(zone);
    await act(async () => { root!.render(createElement(App)); });
    await vider(30);

    const libelles = boutons().map((b) => b.textContent?.trim());
    expect(libelles).toEqual(['اليوم', 'الوحدات', 'الباك والمنهجية', 'مستواي']);
    expect(boutons()[0].getAttribute('aria-current')).toBe('page');
    // الرئيسية — مكتب المراجعة الهادئ: حصة اليوم + بطاقتان أكاديميتان ثانويتان بلا تكديس
    expect(zone.textContent).toContain('حصة اليوم');
    expect(zone.textContent).toContain('خطة إنقاذ الفرض');
    expect(zone.textContent).toContain('تحدّي وثيقة باك (5 د)');
    expect(zone.textContent).not.toContain('تثبيت سريع (3 د)');
    expect(zone.textContent).not.toContain('واش راك دير درك؟');
    expect(zone.textContent).not.toContain('خطة الـ 30 يومًا');
    expect(zone.textContent).not.toContain('67 بنية');
    // أيقونات lucide-react مميّزة لكل بطاقة في مكتب المراجعة (بدل أيقونة البوصلة المكرّرة)
    expect(zone.querySelectorAll('[data-testid="home-study-desk"] svg').length).toBeGreaterThanOrEqual(3);

    await act(async () => { await import('../components/Tadarobati'); });
    await act(async () => { boutons()[2].click(); });
    await vider(60);
    expect(zone.textContent).toContain('الباك والمنهجية');
    expect(boutons()[2].getAttribute('aria-current')).toBe('page');
    expect(boutons()[0].getAttribute('aria-current')).toBeNull();

    // أستوديو الامتحان والمنهجية: تبويبان منزلقان نظيفان (المنهجية | مواضيع الباك)
    const studioTablist = zone.querySelector('[data-testid="bac-studio-tabs"]');
    const tabs = [...(studioTablist?.querySelectorAll('[role="tab"]') ?? [])] as HTMLButtonElement[];
    expect(tabs.length).toBe(2);
    expect(tabs.map((t) => t.textContent?.trim())).toEqual(['المنهجية', 'مواضيع الباك']);
    expect(zone.textContent).toContain('خطّة تمريني في نقرتين');
    expect(zone.textContent).toContain('إتقان المنهجية في 10 دقائق');
    expect(zone.textContent).toContain('سرّ الـ 3 جيوب');
    expect(zone.textContent).toContain('نفس القالب · 3 وحدات');
    expect(zone.textContent).toContain('قلم المصحّح الأحمر');
    expect(zone.textContent).toContain('سرّ النصّ العلمي والمخطّط');
    expect(zone.textContent).toContain('قاموس الأفعال الأدائية');
    expect(zone.textContent).not.toContain('0 / 140');
    expect(zone.querySelectorAll('[data-testid="bac-studio-page"] svg').length).toBe(0);

    // التبديل إلى تبويب «مواضيع الباك»
    await act(async () => { tabs[1].click(); });
    await vider(30);
    const txtSujets = zone.textContent ?? '';
    expect(txtSujets).toContain('6 مواضيع باك رسمية (2024–2026) + موضوعان تدريبيان بنمط الباك');
    expect(txtSujets).toContain('تحدّي وثيقة باك');
    expect(txtSujets).toContain('قاعة الامتحان');

    // مكتبة الوحدات: شريط بحث/الخريطة المثبّت، شرائح المجالات، وأيقونات الوحدات العلمية (دون زرّ 22 تجربة مخبرية المضلّل)
    await act(async () => { await import('../components/Masari'); });
    await act(async () => { boutons()[1].click(); });
    await vider(60);
    expect(zone.textContent).not.toContain('22 تجربة مخبرية');
    expect(zone.querySelector('[data-testid="btn-masari-recherche"]')?.textContent).toContain('بحث');
    expect(zone.querySelector('[data-testid="btn-masari-mindmap"]')?.textContent).toContain('الخريطة');
    expect(zone.querySelector('[data-testid="masari-filter-d1"]')?.textContent).toContain('المجال 1');
    expect(zone.textContent).toContain('التخصّص الوظيفي للبروتينات');
    expect(zone.querySelectorAll('[data-testid="masari-curriculum-library"] svg').length).toBeGreaterThanOrEqual(6);

    // النقر على أيقونة التطبيق في الشريط العلوي يُعيد مباشرةً إلى الرئيسية
    const brandBtn = zone.querySelector('[data-testid="brand-home-btn"]') as HTMLButtonElement | null;
    expect(brandBtn).toBeTruthy();
    await act(async () => { brandBtn!.click(); });
    await vider(30);
    expect(boutons()[0].getAttribute('aria-current')).toBe('page');
    expect(zone.textContent).toContain('حصة اليوم');
  });
});
