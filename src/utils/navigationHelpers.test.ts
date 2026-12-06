import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  planNavigationOnglet,
  planRetourAccueilHero,
  remonterEnHaut,
} from './navigationHelpers';

describe('navigationHelpers', () => {
  it('returns smooth scroll to hero when clicking brand logo already on Home', () => {
    const plan = planRetourAccueilHero('principal', false);
    assert.equal(plan.ongletCible, 'principal');
    assert.equal(plan.doitFermerModes, true);
    assert.equal(plan.comportementScroll, 'smooth');
  });

  it('redirects immediately to Home hero from another tab or active mode', () => {
    const depuisOnglet = planRetourAccueilHero('tadarobati', false);
    assert.equal(depuisOnglet.ongletCible, 'principal');
    assert.equal(depuisOnglet.doitFermerModes, true);
    assert.equal(depuisOnglet.comportementScroll, 'auto');

    const depuisMode = planRetourAccueilHero('principal', true);
    assert.equal(depuisMode.ongletCible, 'principal');
    assert.equal(depuisMode.doitFermerModes, true);
    assert.equal(depuisMode.comportementScroll, 'auto');
  });

  it('uses smooth scroll when re-clicking the currently active tab', () => {
    const meme = planNavigationOnglet('masari', 'masari', false);
    assert.equal(meme.ongletCible, 'masari');
    assert.equal(meme.comportementScroll, 'smooth');

    const autre = planNavigationOnglet('masari', 'tadarobati', false);
    assert.equal(autre.ongletCible, 'tadarobati');
    assert.equal(autre.comportementScroll, 'auto');
  });

  it('calls window.scrollTo safely and handles missing scrollTo gracefully', () => {
    const appels: ScrollToOptions[] = [];
    const ok = remonterEnHaut(
      {
        scrollY: 420,
        scrollTo: (opts) => {
          appels.push(opts);
        },
      },
      'smooth',
    );
    assert.equal(ok, true);
    assert.deepEqual(appels, [{ top: 0, behavior: 'smooth' }]);

    assert.equal(remonterEnHaut(undefined, 'smooth'), false);
    assert.equal(remonterEnHaut({}, 'smooth'), false);
  });
});
