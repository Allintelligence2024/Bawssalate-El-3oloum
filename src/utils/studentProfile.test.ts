import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  CLE_STUDENT_PROFILE,
  cleanStudentName,
  formatClosingMessage,
  formatGreeting,
  formatVocative,
  loadStudentProfile,
  resolveStudentName,
  saveStudentProfile,
} from './studentProfile';

function installLocalStorageMock() {
  const store = new Map<string, string>();
  const mock = {
    getItem: (k: string) => (store.has(k) ? store.get(k)! : null),
    setItem: (k: string, v: string) => { store.set(k, String(v)); },
    removeItem: (k: string) => { store.delete(k); },
    clear: () => { store.clear(); },
    key: (i: number) => Array.from(store.keys())[i] ?? null,
    get length() { return store.size; },
  };
  vi.stubGlobal('localStorage', mock);
  return mock;
}

describe('studentProfile', () => {
  beforeEach(() => {
    installLocalStorageMock();
    localStorage.clear();
  });

  it('formate une salutation propre avec prénom renseigné', () => {
    expect(formatGreeting(' أمين ')).toBe('أهلًا أمين');
    expect(formatVocative('يوسف')).toBe('يا يوسف');
    expect(formatClosingMessage('يوسف')).toBe('أنهيتَ حصّة اليوم يا يوسف — سكّر التطبيق وارتاح');
  });

  it('retombe proprement sur «أهلًا بك» sans «يا » orphelin si vide ou défaut «تلميذ»', () => {
    expect(formatGreeting('')).toBe('أهلًا بك');
    expect(formatGreeting('   ')).toBe('أهلًا بك');
    expect(formatGreeting(null)).toBe('أهلًا بك');
    expect(formatGreeting('تلميذ')).toBe('أهلًا بك');
    expect(formatVocative('')).toBe('');
    expect(formatVocative('تلميذ')).toBe('');
    expect(formatClosingMessage('')).toBe('أنهيتَ حصّة اليوم — سكّر التطبيق وارتاح');
    expect(formatClosingMessage('')).not.toContain('يا ');
  });

  it('nettoie les espaces multiples et tronque à 24 caractères', () => {
    expect(cleanStudentName('  خليل   الأمين  ')).toBe('خليل الأمين');
    expect(cleanStudentName('أ'.repeat(40)).length).toBe(24);
  });

  it('sauvegarde et synchronise le prénom avec murajih_svt_v1.nom et la filière', () => {
    localStorage.setItem('murajih_svt_v1', JSON.stringify({ nom: 'تلميذ', version: 3 }));
    const saved = saveStudentProfile({ firstName: 'يوسف', filiere: 'maths' }, 12345);
    expect(saved).toEqual({ firstName: 'يوسف', filiere: 'maths', updatedAt: 12345 });

    const reloaded = loadStudentProfile();
    expect(reloaded.firstName).toBe('يوسف');
    expect(reloaded.filiere).toBe('maths');

    const etat = JSON.parse(localStorage.getItem('murajih_svt_v1')!);
    expect(etat.nom).toBe('يوسف');
  });

  it('lit le prénom depuis murajih_svt_v1.nom si le profil dédié est absent', () => {
    localStorage.setItem('murajih_svt_v1', JSON.stringify({ nom: 'مريم' }));
    expect(loadStudentProfile().firstName).toBe('مريم');
    expect(resolveStudentName('تلميذ')).toBe('مريم');
  });

  it('tolère un JSON corrompu sans planter', () => {
    localStorage.setItem(CLE_STUDENT_PROFILE, '{corrompu!!!');
    localStorage.setItem('murajih_svt_v1', 'not-json');
    expect(loadStudentProfile()).toEqual({
      firstName: '',
      filiere: 'sciences_exp',
      updatedAt: 0,
    });
  });
});
