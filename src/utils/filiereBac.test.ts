// @vitest-environment jsdom
import { describe, expect, it, beforeEach } from 'vitest';
import {
  chargerFiliereBac,
  fromBacAssetFiliere,
  normaliserFiliereBac,
  sauvegarderFiliereBac,
  toBacAssetFiliere,
  CLE_STOCKAGE_FILIERE,
} from './filiereBac';

describe('filiereBac alignment (math <-> m)', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('maps math/m to canonical asset filiere m', () => {
    expect(toBacAssetFiliere('math')).toBe('m');
    expect(toBacAssetFiliere('m')).toBe('m');
    expect(toBacAssetFiliere('se')).toBe('se');
    expect(toBacAssetFiliere(undefined)).toBe('se');
  });

  it('normalizes legacy values to config filiere', () => {
    expect(normaliserFiliereBac('math')).toBe('math');
    expect(normaliserFiliereBac('m')).toBe('math'); // backward compat
    expect(normaliserFiliereBac('se')).toBe('se');
    expect(normaliserFiliereBac('anything')).toBe('se');
  });

  it('fromBacAssetFiliere maps m -> math', () => {
    expect(fromBacAssetFiliere('m')).toBe('math');
    expect(fromBacAssetFiliere('se')).toBe('se');
  });

  it('chargerFiliereBac reads legacy "math" and "m" transparently', () => {
    localStorage.setItem(CLE_STOCKAGE_FILIERE, 'math');
    expect(chargerFiliereBac()).toBe('math');
    expect(toBacAssetFiliere(chargerFiliereBac())).toBe('m');

    localStorage.setItem(CLE_STOCKAGE_FILIERE, 'm');
    expect(chargerFiliereBac()).toBe('math');
    expect(toBacAssetFiliere(chargerFiliereBac())).toBe('m');
  });

  it('sauvegarderFiliereBac persists canonical config value', () => {
    sauvegarderFiliereBac('math');
    expect(localStorage.getItem(CLE_STOCKAGE_FILIERE)).toBe('math');
  });
});
