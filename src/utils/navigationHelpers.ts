// أدوات تنقّل صافية للعودة السلسة إلى أعلى البطل عند النقر على شعار التطبيق أو إعادة النقر على التبويب.

export interface CibleScroll {
  scrollY?: number;
  scrollTo?: (options: ScrollToOptions) => void;
  document?: {
    scrollingElement?: { scrollTop: number; scrollTo?: (options: ScrollToOptions) => void } | null;
    documentElement?: { scrollTop: number; scrollTo?: (options: ScrollToOptions) => void } | null;
    body?: { scrollTop: number; scrollTo?: (options: ScrollToOptions) => void } | null;
  };
}

export interface PlanNavigation {
  ongletCible: string;
  doitFermerModes: boolean;
  comportementScroll: ScrollBehavior;
}

export function planRetourAccueilHero(
  ongletActuel: string,
  modeActif: boolean,
): PlanNavigation {
  const dejaSurHeroAccueil = ongletActuel === 'principal' && !modeActif;
  return {
    ongletCible: 'principal',
    doitFermerModes: true,
    comportementScroll: dejaSurHeroAccueil ? 'smooth' : 'auto',
  };
}

export function planNavigationOnglet(
  ongletActuel: string,
  ongletCible: string,
  modeActif: boolean,
): PlanNavigation {
  const memeEcranActif = ongletActuel === ongletCible && !modeActif;
  return {
    ongletCible,
    doitFermerModes: true,
    comportementScroll: memeEcranActif ? 'smooth' : 'auto',
  };
}

/**
 * يعيد التمرير إلى أعلى الصفحة بأمان (مع دعم كل حاويات التمرير والتوافق مع بيئات الاختبار).
 */
export function remonterEnHaut(
  win: CibleScroll | undefined,
  behavior: ScrollBehavior = 'smooth',
): boolean {
  if (!win) return false;
  const doc = win.document;
  const conteneurs = [doc?.scrollingElement, doc?.documentElement, doc?.body].filter(
    (el): el is { scrollTop: number; scrollTo?: (options: ScrollToOptions) => void } => Boolean(el),
  );
  const positionMax = Math.max(
    typeof win.scrollY === 'number' ? win.scrollY : 0,
    ...conteneurs.map((el) => el.scrollTop || 0),
  );
  if (positionMax <= 0) return false;

  let scrolled = false;
  if (typeof win.scrollTo === 'function') {
    try {
      win.scrollTo({ top: 0, behavior });
      scrolled = true;
    } catch {
      /* ignore in non-browser environments */
    }
  }
  for (const el of conteneurs) {
    if (el.scrollTop > 0) {
      if (typeof el.scrollTo === 'function') {
        try {
          el.scrollTo({ top: 0, behavior });
          scrolled = true;
          continue;
        } catch {
          /* fallback below */
        }
      }
      el.scrollTop = 0;
      scrolled = true;
    }
  }
  return scrolled;
}
