// حاجز أخطاء عام — يمنع الشاشة البيضاء عند خطأ عرض غير متوقّع مع حفظ إمكانية استخراج نسخة احتياطية.

import { Component, type ErrorInfo, type ReactNode } from 'react';
import { CLE_ETAT } from '../utils/storage';
import { aujourdhui } from '../utils/dates';
import { estErreurImportDynamique } from '../utils/lazyRetry';

interface Props {
  children: ReactNode;
  onRetour?: () => void;
}

interface State {
  enErreur: boolean;
  exportEffectue: boolean;
  erreurChargement?: boolean;
}

/** Retire systématiquement compte, motDePasse, jeton et consentements de tout export de secours. */
export function nettoyerBrutSecours(brut: string): string | null {
  try {
    const parsed: unknown = JSON.parse(brut);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    const copie = { ...(parsed as Record<string, unknown>) };
    delete copie.compte;
    delete copie.consentementSync;
    delete copie.consentementSyncDecideLe;
    return JSON.stringify(
      {
        application: 'بوصلة العلوم · نسخة إنقاذ محليّة',
        version: 3,
        exporteLe: new Date().toISOString(),
        etat: copie,
      },
      null,
      2,
    );
  } catch {
    return null;
  }
}

function telechargerSecoursLocal(): boolean {
  try {
    const brut = localStorage.getItem(CLE_ETAT);
    if (!brut) return false;
    const nettoye = nettoyerBrutSecours(brut);
    if (!nettoye) return false;
    const blob = new Blob([nettoye], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bousala-secours-${aujourdhui()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    return true;
  } catch {
    return false;
  }
}

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { enErreur: false, exportEffectue: false };

  static getDerivedStateFromError(error?: unknown): State {
    if (estErreurImportDynamique(error)) {
      return { enErreur: true, exportEffectue: false, erreurChargement: true };
    }
    return { enErreur: true, exportEffectue: false };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo): void {
    // لا نُرسل شيئًا إلى أي خادم: نكتفي بوضع الواجهة في حالة استعادة آمنة.
  }

  reessayer = () => {
    if (this.state.erreurChargement) {
      window.location.reload();
      return;
    }
    this.setState({ enErreur: false, exportEffectue: false, erreurChargement: undefined });
    if (this.props.onRetour) {
      this.props.onRetour();
    } else {
      window.location.reload();
    }
  };

  exporterSecours = () => {
    const ok = telechargerSecoursLocal();
    if (ok) this.setState({ exportEffectue: true });
  };

  render(): ReactNode {
    if (!this.state.enErreur) return this.props.children;
    const estChargement = Boolean(this.state.erreurChargement);
    return (
      <main dir="rtl" role="alert" className="grid min-h-dvh place-items-center bg-cream px-4 py-8">
        <section className="card w-full max-w-md p-6 text-right">
          <p className="eyebrow">بوصلة العلوم</p>
          <h1 className="font-naskh mt-1 text-2xl font-black text-forest-deep">
            {estChargement ? 'تعذّر تحميل هذه الشاشة مؤقّتًا' : 'توقّف العرض مؤقّتًا'}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-ink-soft">
            {estChargement
              ? 'ربّما وُجد تحديث جديد للتطبيق أو انقطع الاتصال لحظة تحميل الشاشة. بياناتك وتقدّمك المحفوظ آمنة تمامًا؛ أعد تحميل الصفحة للمتابعة.'
              : 'حدث خلل غير متوقّع في هذه الشاشة. بياناتك وتقدّمك المحفوظ على هذا الجهاز لم يُمسّا.'}
          </p>
          <div className="mt-5 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={this.reessayer}
              className="btn btn-primary w-full text-sm"
            >
              {estChargement
                ? 'تحديث الصفحة والمتابعة'
                : this.props.onRetour
                  ? 'العودة إلى الشاشة السابقة'
                  : 'إعادة فتح التطبيق'}
            </button>
            <button
              type="button"
              onClick={this.exporterSecours}
              className="btn btn-ghost w-full border border-line text-sm"
            >
              تصدير نسخة احتياطية سريعة
            </button>
          </div>
          {this.state.exportEffectue && (
            <p className="mt-3 text-xs font-bold text-forest">
              تمّ تنزيل نسخة من بياناتك المحلّية بنجاح.
            </p>
          )}
        </section>
      </main>
    );
  }
}
