// @vitest-environment jsdom
// «أنا» المبسّطة في قسمين واضحين: «تحليل أدائي» (شجرة التحليل التفاعلية) + «إعداداتي».
// الإعدادات تبقى مركّبة بـ hidden حتى لا تفقد الاستعادة والمزامنة الوصول إليها.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import Ana from '../components/Ana';
import { migrerEtat } from '../utils/etat';

let root: Root | undefined;
let zone: HTMLDivElement | undefined;

afterEach(async () => {
  if (root) await act(async () => root!.unmount());
  root = undefined;
  zone?.remove();
  zone = undefined;
});

async function monter() {
  (globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  zone = document.createElement('div');
  document.body.append(zone);
  root = createRoot(zone);
  const rien = vi.fn();
  await act(async () => {
    root!.render(createElement(Ana, {
      etat: migrerEtat({ nom: 'أمين', journal: ['2026-11-20', '2026-11-21'] }),
      carnet: [],
      onEffacerCarnet: rien,
      onNom: rien,
      onDateBac: rien,
      onSupprimerNote: rien,
      onReinitialiser: () => true,
      onRestaurer: rien,
      onConsentementSync: rien,
      onObjectif: rien,
      onModeIntensif: rien,
      onTailleTexte: rien,
      onOuvrirDiagnostic: rien,
      onOuvrirLecon: rien,
      onDemarrerRevision: rien,
      onBasculerFavori: rien,
      onRappel: rien,
      onAllerExercices: rien,
      onOuvrirConfidentialite: rien,
      onOuvrirEntraineur: rien,
    }));
  });
  return zone;
}

const boutonReglages = () =>
  zone!.querySelector('[data-testid="btn-toggle-settings"]') as HTMLButtonElement | null;

const basculerReglages = async () => {
  const b = boutonReglages();
  expect(b).toBeTruthy();
  await act(async () => { b!.dispatchEvent(new MouseEvent('click', { bubbles: true })); });
};

describe('شاشة «مستواي» المبسّطة وزرّ الإعدادات في الترويسة', () => {
  it('تفتح مباشرة على تحليل الأداء بلا شريط تبويبات وتُبقي الإعدادات مطوية دون تفكيكها', async () => {
    await monter();
    expect(zone!.querySelectorAll('[role="tab"]').length).toBe(0);
    expect(boutonReglages()!.getAttribute('aria-label')).toBe('إعداداتي');

    const arbre = zone!.querySelector('[data-testid="arbre-analyse-dashboard"]') as HTMLElement;
    expect(arbre).toBeTruthy();
    expect(arbre.parentElement?.hasAttribute('hidden')).toBe(false);
    expect(zone!.textContent).toContain('البوصلة الحديدية');
    expect(zone!.textContent).toContain('3 مجالات ← 11 وحدة رسمية');

    const nomInput = zone!.querySelector<HTMLInputElement>('#nom')!;
    expect(nomInput.value).toBe('أمين');
    expect(nomInput.closest('div[hidden]')).toBeTruthy();
  });

  it('تبدّل بين «مستواي» و«إعداداتي» عبر أيقونة الإعدادات دون فقدان حالة الاسم', async () => {
    await monter();
    await basculerReglages();
    expect(boutonReglages()!.getAttribute('aria-label')).toBe('رجوع إلى مستواي');
    const nomInput = zone!.querySelector<HTMLInputElement>('#nom')!;
    expect(nomInput.closest('div[hidden]')).toBeNull();
    expect(zone!.textContent).toContain('النسخة الاحتياطية');

    await basculerReglages();
    expect(boutonReglages()!.getAttribute('aria-label')).toBe('إعداداتي');
    expect(zone!.querySelector<HTMLInputElement>('#nom')!.value).toBe('أمين');
  });
});
