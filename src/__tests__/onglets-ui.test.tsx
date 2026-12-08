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
    // الرئيسية تعرض وحدتك الحالية + مداخل الباك الثلاثة دون إرباك «67 بنية»
    expect(zone.textContent).toContain('واش راك دير درك؟');
    expect(zone.textContent).toContain('كملت فيديو في اليوتيوب؟');
    expect(zone.textContent).not.toContain('67 بنية');
    expect(zone.textContent).not.toContain('المعجم السقراطي');

    await act(async () => { await import('../components/Tadarobati'); });
    await act(async () => { boutons()[2].click(); });
    await vider(60);
    expect(zone.textContent).toContain('الباك والمنهجية');
    expect(boutons()[2].getAttribute('aria-current')).toBe('page');
    expect(boutons()[0].getAttribute('aria-current')).toBeNull();

    // التحقّق من التبويبات الداخلية الثلاثة (الباك والورقة افتراضيًّا · 3 بطاقات بلا تكرار)
    const ongletsInternes = [...zone.querySelectorAll('[role="tab"]')] as HTMLButtonElement[];
    expect(ongletsInternes.map((b) => b.textContent?.trim())).toEqual([
      'الباك والورقة',
      'المنهجية والمختبر',
      'تثبيت 3 د',
    ]);
    expect(zone.textContent).toContain('مواضيع البكالوريا الرسمية');
    expect(zone.textContent).toContain('باني النص العلمي والتحرير');
    expect(zone.textContent).toContain('اختبار جاهزية الباك');

    // التبويب الثاني: المنهجية والمختبر — المنهجية أوّلًا كبطاقة رئيسية قبل مختبر الفضول
    await act(async () => { ongletsInternes[1].click(); });
    await vider(30);
    const txtLabo = zone.textContent ?? '';
    expect(txtLabo).toContain('منهجية البوصلة — مختبر الإجابة');
    expect(txtLabo).toContain('مختبر الفضول التفاعلي');
    expect(txtLabo).toContain('الوثائق والرسوم الوظيفية');
    expect(txtLabo.indexOf('منهجية البوصلة — مختبر الإجابة')).toBeLessThan(
      txtLabo.indexOf('مختبر الفضول التفاعلي'),
    );

    // التبويب الثالث: تثبيت سريع — جلسة 3 دقائق الذكية + صيّاد الفخاخ + البطاقات وبنك الأسئلة
    await act(async () => { ongletsInternes[2].click(); });
    await vider(30);
    expect(zone.textContent).toContain('جلسة 3 دقائق ذكية');
    expect(zone.textContent).toContain('صيّاد الفخاخ');
    expect(zone.textContent).toContain('البطاقات الذكية');

    // النقر على أيقونة التطبيق في الشريط العلوي يُعيد مباشرةً إلى الرئيسية
    const brandBtn = zone.querySelector('[data-testid="brand-home-btn"]') as HTMLButtonElement | null;
    expect(brandBtn).toBeTruthy();
    await act(async () => { brandBtn!.click(); });
    await vider(30);
    expect(boutons()[0].getAttribute('aria-current')).toBe('page');
    expect(zone.textContent).toContain('واش راك دير درك؟');
  });
});
